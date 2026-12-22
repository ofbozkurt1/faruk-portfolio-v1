/**
 * ResponsiveImage Component
 * Serves responsive images with AVIF + WebP sources, optional mobile source, and safe fallback support.
 */

import { useEffect, useState } from 'react'

export default function ResponsiveImage({
    src,
    avifSrc,
    mobileSrc,
    mobileAvifSrc,
    fallbackSrc,
    alt = '',
    className = '',
    sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
    priority = false,
    style = {},
    ...props
}) {
    const [activeSrc, setActiveSrc] = useState(src)
    const finalMobileSrc = mobileSrc || null

    const loading = priority ? 'eager' : 'lazy'
    const decoding = 'async'
    const priorityAttrs = priority ? { fetchpriority: 'high' } : {}

    useEffect(() => {
        setActiveSrc(src)
    }, [src])

    return (
        <picture>
            {mobileAvifSrc && (
                <source
                    media="(max-width: 768px)"
                    type="image/avif"
                    srcSet={mobileAvifSrc}
                />
            )}

            {finalMobileSrc && (
                <source
                    media="(max-width: 768px)"
                    srcSet={finalMobileSrc}
                />
            )}

            {avifSrc && (
                <source
                    type="image/avif"
                    srcSet={avifSrc}
                />
            )}

            <img
                src={activeSrc}
                alt={alt}
                className={className}
                style={style}
                sizes={sizes}
                loading={loading}
                decoding={decoding}
                {...priorityAttrs}
                onError={() => {
                    if (fallbackSrc && activeSrc !== fallbackSrc) {
                        setActiveSrc(fallbackSrc)
                    }
                }}
                {...props}
            />
        </picture>
    )
}
