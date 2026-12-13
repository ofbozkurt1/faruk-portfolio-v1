/**
 * Image Path Generator Utility
 * Resolves optimized project images from the centralized media catalog.
 */

import { getImageAsset } from '../config/media'
import { PROJECT_MEDIA } from '../data/mediaCatalog'

function getProjectMediaConfig(projectId) {
    return PROJECT_MEDIA[projectId] || null
}

/**
 * Get a single post image path (WebP string)
 */
export function getPostImage(projectId, imageNumber) {
    const config = getProjectMediaConfig(projectId)
    const basePath = config?.posts?.[imageNumber - 1]
    if (basePath) {
        return getImageAsset(basePath, 'sm').webp
    }
    return `/gorseller/${projectId}/pst${imageNumber}.webp`
}

/**
 * Get a single story image path (WebP string)
 */
export function getStoryImage(projectId, imageNumber) {
    const config = getProjectMediaConfig(projectId)
    const basePath = config?.stories?.[imageNumber - 1]
    if (basePath) {
        return getImageAsset(basePath, 'sm').webp
    }
    return `/gorseller/${projectId}/str${imageNumber}.webp`
}

/**
 * Get stack preview images for a project
 * Uses posts first, then fills with stories if needed (max 5 images)
 * @returns {Array<{src: string, avifSrc: string|null, type: 'post'|'story'}>}
 */
export function getStackImages(projectId, postCount = 5, storyCount = 0, stackFormat = 'post') {
    const config = getProjectMediaConfig(projectId)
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

export function getPostImages(projectId, postCount, size = 'lg') {
    const config = getProjectMediaConfig(projectId)
    if (config) {
        return config.posts.map((basePath) => getImageAsset(basePath, size).webp)
    }
    if (!postCount || postCount <= 0) return []
    return Array.from({ length: postCount }, (_, index) => getPostImage(projectId, index + 1))
}

export function getStoryImages(projectId, storyCount, size = 'lg') {
    const config = getProjectMediaConfig(projectId)
    if (config) {
        return config.stories.map((basePath) => getImageAsset(basePath, size).webp)
    }
    if (!storyCount || storyCount <= 0) return []
    return Array.from({ length: storyCount }, (_, index) => getStoryImage(projectId, index + 1))
}

export function getProjectImagePath(projectId, type, imageNumber) {
    switch (type) {
        case 'story':
            return getStoryImage(projectId, imageNumber)
        case 'post':
        default:
            return getPostImage(projectId, imageNumber)
    }
}
