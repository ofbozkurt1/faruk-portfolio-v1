import { memo, useEffect, useRef } from 'react'
import { useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import ResponsiveImage from '../../components/ui/ResponsiveImage'
import { usePrefersReducedMotion } from '../../hooks'
import { INSTAGRAM_POSTS, INSTAGRAM_REELS } from '../../data/mediaCatalog'

function HeartIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />
        </svg>
    )
}

function CommentIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H7l-4 3v-6.5A8.5 8.5 0 1 1 21 11.5Z" />
        </svg>
    )
}

function VerifiedIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-400 md:h-6 md:w-6" aria-label="Verified account" role="img">
            <path
                fill="currentColor"
                d="M12 2.2l2.4 1.7 3-.2 1.1 2.8 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-1.1 2.8-3-.2-2.4 1.7-2.4-1.7-3 .2-1.1-2.8L3 14.1l.9-2.9L3 8.3l2.5-1.7 1.1-2.8 3 .2L12 2.2z"
            />
            <path
                fill="none"
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8.2 12.2l2.4 2.3 5.2-5.4"
            />
        </svg>
    )
}

function ReelsIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 sm:h-5 sm:w-5 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path d="M3 8.5h18" />
            <path d="M9.5 3l2.2 5.5" />
            <path d="M14.5 3l2.2 5.5" />
            <path d="M10.2 12.2l4.8 2.8-4.8 2.8v-5.6z" fill="currentColor" stroke="none" />
        </svg>
    )
}

function GridIcon() {
    return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-white/60" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
        </svg>
    )
}

const InstagramReelCard = memo(function InstagramReelCard({ alt, item }) {
    const cardRef = useRef(null)
    const videoRef = useRef(null)
    const prefersReducedMotion = usePrefersReducedMotion()
    const isInView = useInView(cardRef, { amount: 0.25, once: false })
    const shouldPlay = !prefersReducedMotion && isInView

    useEffect(() => {
        const videoEl = videoRef.current
        if (!videoEl) return
        if (shouldPlay) {
            videoEl.play().catch(() => {})
        } else {
            videoEl.pause()
        }
    }, [shouldPlay])

    return (
        <article ref={cardRef} className="group relative aspect-[9/16] overflow-hidden rounded-md border border-white/10 bg-[#0a0a0a]">
            <video
                ref={videoRef}
                src={isInView ? item.src : undefined}
                poster={item.poster}
                aria-label={alt}
                muted
                loop
                playsInline
                preload={isInView ? 'metadata' : 'none'}
                className="h-full w-full object-cover"
            />

            <div className="pointer-events-none absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-10">
                <ReelsIcon />
            </div>

            <div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/0 text-white opacity-0 transition-all duration-300 group-hover:bg-black/50 group-hover:opacity-100">
                <div className="flex items-center gap-2 text-sm font-medium">
                    <HeartIcon />
                    <span>12.4K</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                    <CommentIcon />
                    <span>382</span>
                </div>
            </div>
        </article>
    )
})

const InstagramPostCard = memo(function InstagramPostCard({ alt, post }) {
    return (
        <article className="group relative aspect-[4/5] overflow-hidden rounded-md border border-white/10 bg-[#0a0a0a]">
            <ResponsiveImage
                src={post.src}
                avifSrc={post.avifSrc}
                alt={alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 flex items-center justify-center gap-6 bg-black/0 text-white opacity-0 transition-all duration-300 group-hover:bg-black/50 group-hover:opacity-100">
                <div className="flex items-center gap-2 text-sm font-medium">
                    <HeartIcon />
                    <span>12.4K</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium">
                    <CommentIcon />
                    <span>382</span>
                </div>
            </div>
        </article>
    )
})

export default function InstagramShowcase() {
    const { t } = useTranslation()

    return (
        <section id="instagram-showcase" className="relative w-full py-14 md:py-24 container-padding">
            <div className="mx-auto max-w-4xl">
                <div className="flex flex-col items-center text-center gap-5 md:flex-row md:items-start md:text-left md:gap-10">
                    <div className="h-28 w-28 shrink-0 rounded-full border-2 border-gray-700 p-1.5 md:h-56 md:w-56">
                        <ResponsiveImage
                            src="/gorseller/profil/pp-lg.webp"
                            avifSrc="/gorseller/profil/pp-lg.avif"
                            mobileSrc="/gorseller/profil/pp-sm.webp"
                            mobileAvifSrc="/gorseller/profil/pp-sm.avif"
                            fallbackSrc="/gorseller/profil/ppwebp1.webp"
                            alt={t('instagramShowcase.profileAlt', 'grafikfaruk profile')}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full rounded-full object-cover"
                        />
                    </div>

                    <div className="flex-1 w-full">
                        <div className="flex items-center justify-center md:justify-start gap-3 md:gap-4">
                            <h2 className="text-3xl font-bold tracking-tight text-gray-100 md:text-5xl">grafikfaruk</h2>
                            <VerifiedIcon />
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-3 text-xs sm:text-sm text-gray-300 md:mt-6 md:flex md:items-center md:gap-10 md:text-base">
                            <p><span className="font-semibold text-gray-100">148</span> {t('instagramShowcase.posts', 'Posts')}</p>
                            <p><span className="font-semibold text-gray-100">1217</span> {t('instagramShowcase.followers', 'Followers')}</p>
                            <p><span className="font-semibold text-gray-100">1,204</span> {t('instagramShowcase.following', 'Following')}</p>
                        </div>

                        <div className="mt-4 space-y-1.5 text-sm text-gray-400 md:mt-5 md:text-lg">
                            <p>{t('instagramShowcase.bioLine1', 'Design · Branding · Marketing')}</p>
                            <p>{t('instagramShowcase.bioLine2', 'I design to make your brand stand out.')}</p>
                            <p>{t('instagramShowcase.bioLine3', "Ready to stand out? Let's work together.")}</p>
                        </div>

                        <a
                            href="https://www.instagram.com/grafikfaruk/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-white px-7 py-2.5 text-sm font-medium text-black transition-colors duration-300 hover:bg-gray-200 md:mt-7 md:px-8 md:py-3 md:text-base"
                        >
                            {t('instagramShowcase.follow', 'Takip Et')}
                        </a>
                    </div>
                </div>

                <div className="mt-10 border-t border-white/10 pt-6 md:mt-12 md:pt-8">
                    <div className="mb-3 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
                        <ReelsIcon />
                        <span>{t('instagramShowcase.reelsTab', 'Reels')}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {INSTAGRAM_REELS.map((item) => (
                            <InstagramReelCard
                                key={item.id}
                                alt={t(item.titleKey)}
                                item={item}
                            />
                        ))}
                    </div>

                    <div className="mt-8 md:mt-10 mb-3 flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
                        <GridIcon />
                        <span>{t('instagramShowcase.postsTab', 'Gönderiler')}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                        {INSTAGRAM_POSTS.map((post, index) => (
                            <InstagramPostCard
                                key={post.id}
                                alt={t('instagramShowcase.postAlt', { number: index + 1 })}
                                post={post}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
