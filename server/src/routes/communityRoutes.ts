import crypto from 'node:crypto';
import { Router, type Request } from 'express';
import rateLimit from 'express-rate-limit';
import sharp from 'sharp';
import { COMMUNITY_CATEGORIES, FLAG_REASONS, MAX_MEDIA_BYTES, MEDIA_TYPES, type CommunityCategory } from '../community.js';
import type { DatabaseAdapter } from '../db/types.js';
import { createIncident, findOwnedIncident, isValidIsoDateOnly } from '../services/socialRepository.js';
import { requireAuth, requireModerator } from '../middleware/auth.js';
import { sanitizeExternalText } from '../utils/sanitize.js';

type Medium = { type: typeof MEDIA_TYPES[number]; data: string };
const visible = "status != 'Descartado' AND is_demo = 0 AND (source NOT IN ('x', 'rpp') OR status = 'Verificado')";
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const text = (value: unknown, length: number) => typeof value === 'string' ? sanitizeExternalText(value, length) : '';
const publicName = (owner: string) => 'Vecino ' + owner.slice(0, 6).toUpperCase();

function ownerHash(req: Request) {
  const key = req.get('Authorization')?.replace(/^Bearer /, '');
  return key && /^[a-f0-9]{64}$/.test(key) ? crypto.createHash('sha256').update(key).digest('hex') : null;
}

async function validateMedia(value: unknown): Promise<Medium[] | null> {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 2) return null;
  let bytes = 0;
  const result: Medium[] = [];
  for (const file of value) {
    if (!file || !MEDIA_TYPES.includes(file.type) || typeof file.data !== 'string' ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(file.data)) return null;
    const buffer = Buffer.from(file.data, 'base64');
    bytes += buffer.length;
    if (bytes > MAX_MEDIA_BYTES || buffer.length < 16) return null;
    if (file.type.startsWith('image/')) {
      try {
        const image = sharp(buffer, { limitInputPixels: 20_000_000 });
        const { format } = await image.metadata();
        if (file.type !== 'image/' + format) return null;
        // Re-encode without EXIF or other metadata.
        const cleaned = await image.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp().toBuffer();
        result.push({ type: 'image/webp', data: cleaned.toString('base64') });
      } catch {
        return null;
      }
    } else {
      const mp4 = buffer.toString('ascii', 4, 8) === 'ftyp';
      const webm = buffer.readUInt32BE() === 0x1a45dfa3 && buffer.subarray(4, 128).includes(Buffer.from('webm'));
      if ((file.type === 'video/mp4' && !mp4) || (file.type === 'video/webm' && !webm)) return null;
      result.push({ type: file.type, data: buffer.toString('base64') });
    }
  }
  return result;
}

async function validateAvatar(data: unknown) {
  if (typeof data !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(data) || data.length > 50_000) {
    return null;
  }
  try {
    const image = Buffer.from(data.split(',')[1], 'base64');
    const resized = await sharp(image, { limitInputPixels: 1_000_000 }).rotate().resize(96, 96).webp().toBuffer();
    return 'data:image/webp;base64,' + resized.toString('base64');
  } catch {
    return null;
  }
}

export function createCommunityRouter(db: DatabaseAdapter) {
  const router = Router();
  const writeLimit = rateLimit({ windowMs: 60_000, max: 20, message: { error: 'Intenta nuevamente en un minuto.' } });

  router.post('/', writeLimit, async (req, res, next) => {
    try {
      const owner = ownerHash(req);
      const { id, category, riskLevel, approxLocation, date, time } = req.body;
      const title = text(req.body.title, 120);
      const description = text(req.body.description, 500);
      const district = text(req.body.district, 80);
      const validPosition = Number.isFinite(approxLocation?.lat) && Math.abs(approxLocation.lat) <= 90 &&
        Number.isFinite(approxLocation?.lng) && Math.abs(approxLocation.lng) <= 180;
      if (!owner || typeof id !== 'string' || !uuid.test(id) ||
          !COMMUNITY_CATEGORIES.includes(category as CommunityCategory) || !title || description.length < 15 ||
          !district || !validPosition || typeof date !== 'string' || !date || !isValidIsoDateOnly(date) ||
          typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
          !['alto', 'medio', 'informativo'].includes(riskLevel)) {
        return res.status(400).json({ error: 'Revisa la categoría, descripción y ubicación del incidente.' });
      }
      const existing = await findOwnedIncident(db, id, owner);
      if (existing) return res.json({ incident: existing });
      const media = await validateMedia(req.body.media);
      if (!media) return res.status(400).json({ error: 'Adjunta fotos o videos compatibles de hasta 5 MB en total.' });
      const incident = await createIncident(db, {
        category, riskLevel, title, description, district, date, time,
        approxLocation: { lat: approxLocation.lat, lng: approxLocation.lng, address: text(approxLocation.address, 120) },
        evidenceNote: text(req.body.evidenceNote, 300) || undefined,
        reportedByRole: ['Peatón', 'Conductor', 'Comerciante'].includes(req.body.reportedByRole) ? req.body.reportedByRole : 'Ciudadano',
        community: { id, author: publicName(owner), owner, media: media.length ? JSON.stringify(media) : null,
          avatar: await validateAvatar(req.body.avatar) }
      }).catch(async error => {
        const saved = await findOwnedIncident(db, id, owner);
        if (saved) return saved;
        throw error;
      });
      return res.status(201).json({ incident });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const incident = await db.get<{ community_owner: string | null; community_media: string | null }>(
        `SELECT community_owner, community_media FROM incidents WHERE id = ? AND ${visible}`, [req.params.id]
      );
      if (!incident) return res.sendStatus(404);
      const activity = await db.query(
        `SELECT id, kind, author, body, created_at AS "createdAt" FROM community_activity
         WHERE incident_id = ? AND kind IN ('comment', 'update') ORDER BY created_at DESC, id DESC LIMIT 100`, [req.params.id]
      );
      const media = (JSON.parse(incident.community_media || '[]') as Medium[]).map(({ type }) => type);
      res.set('Cache-Control', 'no-store').json({
        activity, media, canUpdate: Boolean(incident.community_owner && incident.community_owner === ownerHash(req))
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/media/:index', async (req, res, next) => {
    try {
      if (!/^[01]$/.test(req.params.index)) return res.sendStatus(404);
      const incident = await db.get<{ community_media: string }>(
        `SELECT community_media FROM incidents WHERE id = ? AND ${visible}`, [req.params.id]
      );
      const medium = (JSON.parse(incident?.community_media || '[]') as Medium[])[Number(req.params.index)];
      if (!medium) return res.sendStatus(404);
      const data = Buffer.from(medium.data, 'base64');
      res.set({
        'Accept-Ranges': 'bytes',
        'Content-Type': medium.type,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'Cache-Control': 'no-store'
      });
      const range = req.range(data.length);
      if (range === -1) return res.status(416).set('Content-Range', `bytes */${data.length}`).end();
      if (Array.isArray(range) && range.type === 'bytes' && range.length === 1) {
        const [{ start, end }] = range;
        return res.status(206).set('Content-Range', `bytes ${start}-${end}/${data.length}`).send(data.subarray(start, end + 1));
      }
      res.send(data);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/flags', requireAuth, requireModerator, async (req, res, next) => {
    try {
      const flags = await db.query(
        `SELECT body AS reason, COUNT(*) AS count FROM community_activity
         WHERE incident_id = ? AND kind = 'flag' GROUP BY body`, [req.params.id]
      );
      res.set('Cache-Control', 'no-store').json({ flags });
    } catch (error) {
      next(error);
    }
  });

  router.post('/:id/activity', writeLimit, async (req, res, next) => {
    try {
      const owner = ownerHash(req);
      const { kind } = req.body;
      const body = text(req.body.body, 500);
      if (!owner || !['comment', 'update', 'flag'].includes(kind) || !body ||
          (kind === 'flag' && !FLAG_REASONS.some(reason => reason === body))) {
        return res.status(400).json({ error: 'Revisa el mensaje o motivo de la denuncia.' });
      }
      const incident = await db.get(`SELECT id FROM incidents WHERE id = ? AND ${visible}`, [req.params.id]);
      if (!incident) return res.sendStatus(404);
      const id = kind === 'flag' ? crypto.createHash('sha256').update(req.params.id + owner).digest('hex') : crypto.randomUUID();
      const result = await db.execute(
        `INSERT INTO community_activity (id, incident_id, kind, author, body, created_at)
         SELECT ?, id, ?, ?, ?, ? FROM incidents WHERE id = ? AND ${visible}
           AND (? != 'update' OR community_owner = ?)
         ON CONFLICT (id) DO NOTHING`,
        [id, kind, kind === 'flag' ? '' : publicName(owner), body, new Date().toISOString(), req.params.id, kind, owner]
      );
      if (!result.changes && kind !== 'flag') return res.status(403).json({ error: 'La publicación no está disponible para esta acción.' });
      res.sendStatus(204);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
