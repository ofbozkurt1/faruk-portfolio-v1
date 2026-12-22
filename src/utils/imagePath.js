/**
 * Image Path Generator Utility
 * Resolves optimized stack preview images from the centralized media catalog.
 */

import { getImageAsset } from '../config/media'
import { PROJECT_MEDIA } from '../data/mediaCatalog'

/**
 * Get stack preview images for a project.
 * Uses posts first, then fills with stories if needed (max 5 images).
 * @returns {Array<{src: string, avifSrc: string|null, type: 'post'|'story'}>}
 */
export function getStackImages(projectId, postCount = 5, storyCount = 0, stackFormat = 'post') {
    const config = PROJECT_MEDIA[projectId] || null
    const images = []
    const maxImages = 5

    const pushItem = (basePath, fallbackPath, type) => {
        if (basePath) {
            const asset = getImageAsset(basePath, 'sm')
            images.push({ src: asset.webp, avifSrc: asset.avif, type })
        } else {
            images.push({ src: fallbackPath, avifSrc: null, type })
        }
    }

    if (stackFormat === 'story') {
        const availableStories = config ? config.stories.length : storyCount
        const storiesToAdd = Math.min(availableStories, maxImages)
        for (let i = 1; i <= storiesToAdd; i++) {
            pushItem(config?.stories?.[i - 1], `/gorseller/${projectId}/str${i}.webp`, 'story')
        }
        return images
    }

    const availablePosts = config ? config.posts.length : postCount
    const postsToAdd = Math.min(availablePosts, maxImages)
    for (let i = 1; i <= postsToAdd; i++) {
        pushItem(config?.posts?.[i - 1], `/gorseller/${projectId}/pst${i}.webp`, 'post')
    }

    const availableStories = config ? config.stories.length : storyCount
    if (images.length < maxImages && availableStories > 0) {
        const storiesToAdd = Math.min(availableStories, maxImages - images.length)
        for (let i = 1; i <= storiesToAdd; i++) {
            pushItem(config?.stories?.[i - 1], `/gorseller/${projectId}/str${i}.webp`, 'story')
        }
    }

    return images
}
