export const MEDIA_BASE_URL = (import.meta.env.VITE_MEDIA_BASE_URL || '/media').replace(/\/+$/, '')

export function mediaUrl(relPath) {
    const cleanPath = String(relPath || '').replace(/^\/+/, '')
    return `${MEDIA_BASE_URL}/${cleanPath}`
}

export function getImageAsset(basePath, size = 'sm') {
    const cleanBase = String(basePath || '').replace(/^\/+/, '')
    const suffix = size === 'lg' ? 'lg' : 'sm'
    const avif = mediaUrl(`${cleanBase}-${suffix}.avif`)
    const webp = mediaUrl(`${cleanBase}-${suffix}.webp`)
    return { avif, webp, src: webp }
}

export function getVideoAsset(basePath) {
    const cleanBase = String(basePath || '').replace(/^\/+/, '')
    return {
        src: mediaUrl(`${cleanBase}.mp4`),
        poster: mediaUrl(`${cleanBase}.webp`),
    }
}
