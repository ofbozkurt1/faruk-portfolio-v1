/**
 * HeroBackground - Ghost Reel Animation
 * CSS-only animations in src/index.css for performance
 */

import ResponsiveImage from '../../components/ui/ResponsiveImage'
import { usePrefersReducedMotion } from '../../hooks'

const postImagesLeft = [
    '/gorseller/slidergorseller/pst1.webp',
    '/gorseller/slidergorseller/pst2.webp',
    '/gorseller/slidergorseller/pst3.webp',
    '/gorseller/slidergorseller/pst4.webp',
    '/gorseller/slidergorseller/pst5.webp',
]

const postImagesRight = [
    '/gorseller/slidergorseller/pst11.webp',
    '/gorseller/slidergorseller/pst12.webp',
    '/gorseller/slidergorseller/pst13.webp',
    '/gorseller/slidergorseller/pst14.webp',
    '/gorseller/slidergorseller/pst15.webp',
]

const storyImagesLeft = [
    '/gorseller/slidergorseller/str1.webp',
    '/gorseller/slidergorseller/str2.webp',
    '/gorseller/slidergorseller/str3.webp',
]

const storyImagesRight = [
    '/gorseller/slidergorseller/str7.webp',
    '/gorseller/slidergorseller/str8.webp',
    '/gorseller/slidergorseller/str9.webp',
]

export default function HeroBackground({ isActive = true }) {
    const prefersReducedMotion = usePrefersReducedMotion()
    const pausedClass = !isActive || prefersReducedMotion ? 'ghost-reel-paused' : ''

    return (
        <>
            <div className={`ghost-reel-left ${pausedClass}`} aria-hidden="true">
                <div className="ghost-columns-left">
                    <div className="ghost-column ghost-column-post scroll-up">
                        <div className="ghost-column-inner">
                            {postImagesLeft.map((src, idx) => (
                                <ResponsiveImage key={`lp-${idx}`} src={src} alt="" className="ghost-image ghost-image-post" priority={false} />
                            ))}
                            {postImagesLeft.map((src, idx) => (
                                <ResponsiveImage key={`lp-dup-${idx}`} src={src} alt="" className="ghost-image ghost-image-post" priority={false} />
                            ))}
                        </div>
                    </div>

                    <div className="ghost-column ghost-column-story scroll-down">
                        <div className="ghost-column-inner">
                            {storyImagesLeft.map((src, idx) => (
                                <ResponsiveImage key={`ls-${idx}`} src={src} alt="" className="ghost-image ghost-image-story" priority={false} />
                            ))}
                            {storyImagesLeft.map((src, idx) => (
                                <ResponsiveImage key={`ls-dup-${idx}`} src={src} alt="" className="ghost-image ghost-image-story" priority={false} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className={`ghost-reel-right ${pausedClass}`} aria-hidden="true">
                <div className="ghost-columns-right">
                    <div className="ghost-column ghost-column-post scroll-up">
                        <div className="ghost-column-inner">
                            {postImagesRight.map((src, idx) => (
                                <ResponsiveImage key={`rp-${idx}`} src={src} alt="" className="ghost-image ghost-image-post" priority={false} />
                            ))}
                            {postImagesRight.map((src, idx) => (
                                <ResponsiveImage key={`rp-dup-${idx}`} src={src} alt="" className="ghost-image ghost-image-post" priority={false} />
                            ))}
                        </div>
                    </div>

                    <div className="ghost-column ghost-column-story scroll-down">
                        <div className="ghost-column-inner">
                            {storyImagesRight.map((src, idx) => (
                                <ResponsiveImage key={`rs-${idx}`} src={src} alt="" className="ghost-image ghost-image-story" priority={false} />
                            ))}
                            {storyImagesRight.map((src, idx) => (
                                <ResponsiveImage key={`rs-dup-${idx}`} src={src} alt="" className="ghost-image ghost-image-story" priority={false} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
