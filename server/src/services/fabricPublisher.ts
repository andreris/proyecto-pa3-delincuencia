import { EventHubProducerClient } from '@azure/event-hubs';
import type { DatabaseAdapter } from '../db/types.js';

interface PendingIncident {
  id: string;
  category: string;
  district: string;
  date: string;
  time: string;
  created_at: string;
  fabric_due_at: string;
}

export async function publishDueIncidents(db: DatabaseAdapter, send: (row: PendingIncident) => Promise<void>) {
  const rows = await db.query<PendingIncident>(
    'SELECT id, category, district, date, time, created_at, fabric_due_at FROM incidents WHERE fabric_due_at <= ? ORDER BY fabric_due_at, id LIMIT 25',
    [new Date().toISOString()]
  );
  for (const row of rows) {
    const lease = new Date(Date.now() + 120_000).toISOString();
    const claim = await db.execute('UPDATE incidents SET fabric_due_at = ? WHERE id = ? AND fabric_due_at = ?', [lease, row.id, row.fabric_due_at]);
    if (!claim.changes) continue;
    await send(row);
    await db.execute('UPDATE incidents SET fabric_due_at = NULL WHERE id = ? AND fabric_due_at = ?', [row.id, lease]);
  }
}

export function startFabricPublisher(db: DatabaseAdapter) {
  const connection = process.env.FABRIC_EVENTSTREAM_CONNECTION_STRING?.trim();
  if (!connection) return async () => {};
  let producer: EventHubProducerClient | undefined;
  let running: Promise<void> | undefined;
  function tick() {
    if (running) return;
    running = publishDueIncidents(db, async row => {
      producer ??= new EventHubProducerClient(connection!);
      const event = {
        tipo_evento: 'incidente_creado', reporte_id: row.id, categoria: row.category,
        distrito: row.district, fecha_incidente: row.date, hora_incidente: row.time,
        creado_en: row.created_at, es_simulado: false
      };
      await producer.sendBatch([{ body: Buffer.from(JSON.stringify(event)), contentType: 'application/json', messageId: row.id }],
        { abortSignal: AbortSignal.timeout(30_000) });
    }).catch(() => console.error('[Fabric] Envío pendiente. Revisa la conexión de Eventstream.'))
      .finally(() => { running = undefined; });
  }
  tick();
  const timer = setInterval(tick, 15_000);
  timer.unref();
  return async () => { clearInterval(timer); await running; await producer?.close(); };
}
