import { useState } from 'react';
import { UserRound } from 'lucide-react';

const avatarKey = (uid: string) => 'vigila.avatar.' + uid;
export const getPublicAvatar = (uid?: string) => uid ? localStorage.getItem(avatarKey(uid)) || undefined : undefined;

export function PublicAvatar({ uid }: { uid: string }) {
  const [avatar, setAvatar] = useState(() => getPublicAvatar(uid));
  const [error, setError] = useState('');

  async function changePhoto(file?: File) {
    if (!file) return;
    setError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Elige una foto JPG, PNG o WebP de hasta 5 MB.');
      return;
    }
    try {
      const photo = await createImageBitmap(file);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 96;
        const context = canvas.getContext('2d');
        if (!context) throw new Error();
        const size = Math.min(photo.width, photo.height);
        context.drawImage(photo, (photo.width - size) / 2, (photo.height - size) / 2, size, size, 0, 0, 96, 96);
        const data = canvas.toDataURL('image/webp', 0.8);
        localStorage.setItem(avatarKey(uid), data);
        setAvatar(data);
      } finally {
        photo.close();
      }
    } catch {
      setError('No se pudo guardar esa foto.');
    }
  }

  return <div className="mt-3 flex items-center gap-3 text-sm">
    <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white/20">
      {avatar ? <img alt="Tu foto de perfil" src={avatar} className="size-full object-cover" /> : <UserRound size={20} aria-hidden />}
    </div>
    <div className="min-w-0">
      <label className="cursor-pointer font-semibold underline focus-within:outline">
        {avatar ? 'Cambiar foto pública' : 'Añadir foto pública'}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
          onChange={event => { void changePhoto(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }} />
      </label>
      {avatar && <button type="button" className="ml-2 min-h-11 underline" onClick={() => {
        localStorage.removeItem(avatarKey(uid)); setAvatar(undefined);
      }}>Quitar</button>}
      <p className="text-xs text-blue-100">Aparecerá en los nuevos reportes que publiques.</p>
      {error && <p role="alert" className="text-xs text-white">{error}</p>}
    </div>
  </div>;
}
