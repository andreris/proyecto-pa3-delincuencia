export const COMMUNITY_CATEGORIES = ['robo', 'asalto', 'acoso', 'arma', 'accidente', 'incendio'] as const;
export type CommunityCategory = typeof COMMUNITY_CATEGORIES[number];
export const FLAG_REASONS = ['Información falsa', 'Contenido inapropiado', 'Información personal'] as const;
export const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'] as const;
export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;
