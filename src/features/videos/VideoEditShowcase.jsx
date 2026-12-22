/**
 * VideoEditShowcase — Dikey Video Edit Bölümü
 * Sinematik fade-in yaklaşımıyla 4 video edit kurgusunu sergiler.
 * Masaüstünde 4 kartlı yatay yerleşim, mobilde tek aktif kart oynatmalı carousel.
 */
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { m, useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { usePrefersReducedMotion, useIsMobileViewport } from '../../hooks'
import { VIDEO_EDIT_VIDEOS } from '../../data/mediaCatalog'

const VideoEditCard = memo(function VideoEditCard({ item, index, isMobileViewport, isMobileActive, t }) {
    const videoRef = useRef(null)
    const cardRef = useRef(null)
    const prefersReducedMotion = usePrefersReducedMotion()
    const isInView = useInView(cardRef, { amount: 0.4, once: false })
    const [isLoaded, setIsLoaded] = useState(index < 2)

    const shouldLoadSource = isMobileViewport ? isMobileActive : isLoaded
    const shouldPlay = !prefersReducedMotion && isInView && (!isMobileViewport || isMobileActive)

    useEffect(() => {
        if (isMobileViewport) {
            if (isInView && isMobileActive) setIsLoaded(true)
        } else if (isInView || index < 2) {
            setIsLoaded(true)
        }
    }, [isInView, isMobileActive, isMobileViewport, index])

    useEffect(() => {
        if (!videoRef.current) return
        if (shouldPlay) {
            videoRef.current.play().catch(() => {})
        } else {
            videoRef.current.pause()
        }
    }, [shouldPlay])

    const showPlayOverlay = !shouldPlay
    const translatedTitle = t(`videoEdit.items.${item.id}.title`, item.title)
    const translatedSub = t(`videoEdit.items.${item.id}.sub`, item.sub)

    return (
        <m.div
            ref={cardRef}
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: index * 0.12, ease: [0.25, 1, 0.5, 1] }}
            className="group relative flex-shrink-0 w-[74vw] max-w-[260px] md:w-full md:max-w-none snap-center"
        >
            <div
                className="relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-black"
                style={{ aspectRatio: '9/16' }}
            >
                <video
                    ref={videoRef}
                    src={shouldLoadSource ? item.src : undefined}
                    poster={item.poster}
                    muted
                    loop
                    playsInline
                    preload={shouldLoadSource ? 'metadata' : 'none'}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />

                <div className="absolute top-3 right-3 z-10">
                    <span className="text-[10px] font-mono text-white/30 tabular-nums">
                        {String(item.id).padStart(2, '0')}
                    </span>
                </div>

                <m.div
                    animate={{ opacity: showPlayOverlay ? 0.65 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                >
                    <div className="w-11 h-11 rounded-full border border-white/40 bg-white/10 flex items-center justify-center">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    </div>
                </m.div>

                <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                    <p className="text-[9px] font-mono uppercase tracking-widest text-white/45 mb-0.5">{translatedSub}</p>
                    <h4 className="text-sm font-bold text-white tracking-tight leading-tight">{translatedTitle}</h4>
                </div>
            </div>
        </m.div>
    )
})

export default function VideoEditShowcase() {
    const { t } = useTranslation()
    const isMobileViewport = useIsMobileViewport()
    const scrollRef = useRef(null)
    const rafRef = useRef(null)
    const [activeMobileIndex, setActiveMobileIndex] = useState(0)

    useEffect(() => () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }, [])

    const handleMobileScroll = useCallback(() => {
        if (!isMobileViewport || !scrollRef.current || rafRef.current) return
        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null
            const container = scrollRef.current
            if (!container) return
            const containerCenter = container.scrollLeft + container.clientWidth / 2
            let closestIndex = 0
            let smallestDistance = Infinity

            for (let i = 0; i < container.children.length; i += 1) {
                const child = container.children[i]
                const childCenter = child.offsetLeft + child.offsetWidth / 2
                const distance = Math.abs(containerCenter - childCenter)
                if (distance < smallestDistance) {
                    smallestDistance = distance
                    closestIndex = i
                }
            }

            setActiveMobileIndex(closestIndex)
        })
    }, [isMobileViewport])

    const scrollToMobileIndex = useCallback((index) => {
        const container = scrollRef.current
        const target = container?.children?.[index]
        if (!target) return
        target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
        setActiveMobileIndex(index)
    }, [])

    return (
        <section id="video-edit" className="relative w-full py-16 md:py-24 overflow-hidden">
            <div className="mx-auto max-w-7xl px-4 md:px-8">
                <m.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-10 md:mb-14 flex flex-col items-center text-center md:flex-row md:items-end md:justify-between md:text-left gap-5 md:gap-4"
                >
                    <div>
                        <div className="flex items-center justify-center md:justify-start gap-3 md:gap-4 mb-2 md:mb-3">
                            <div className="w-8 md:w-12 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3))' }} />
                            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[#F2F2F2]">
                                {t('videoEdit.title')}
                            </h2>
                            <div className="w-8 h-[1px] md:hidden" style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.3), transparent)' }} />
                        </div>
                        <p className="text-sm text-white/50 font-mono md:ml-[64px]">
                            {t('videoEdit.subtitle')}
                        </p>
                    </div>
                    <div className="flex items-center justify-center md:justify-start gap-6 pb-1">
                        <div className="text-center">
                            <p className="text-xl md:text-2xl font-mono font-bold text-white/90">100+</p>
                            <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{t('videoEdit.stats.edits')}</p>
                        </div>
                        <div className="w-px h-8 bg-white/10" />
                        <div className="text-center">
                            <p className="text-xl md:text-2xl font-mono font-bold text-white/90">4K</p>
                            <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{t('videoEdit.stats.quality')}</p>
                        </div>
                        <div className="w-px h-8 bg-white/10" />
                        <div className="text-center">
                            <p className="text-xl md:text-2xl font-mono font-bold text-white/90">Reels</p>
                            <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{t('videoEdit.stats.social')}</p>
                        </div>
                    </div>
                </m.div>

                <div
                    ref={scrollRef}
                    onScroll={handleMobileScroll}
                    className={
                        isMobileViewport
                            ? 'touch-scroll-native flex gap-3 overflow-x-auto -mx-4 px-[13vw] pb-4 snap-x snap-mandatory scrollbar-hide'
                            : 'grid grid-cols-4 gap-3 md:gap-4'
                    }
                >
                    {VIDEO_EDIT_VIDEOS.map((item, index) => (
                        <VideoEditCard
                            key={item.id}
                            item={item}
                            index={index}
                            isMobileViewport={isMobileViewport}
                            isMobileActive={!isMobileViewport || index === activeMobileIndex}
                            t={t}
                        />
                    ))}
                </div>

                {isMobileViewport && (
                    <div className="mt-2 flex items-center justify-center gap-1.5">
                        {VIDEO_EDIT_VIDEOS.map((item, index) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => scrollToMobileIndex(index)}
                                aria-label={t(`videoEdit.items.${item.id}.title`, item.title)}
                                className="flex h-6 items-center justify-center px-1"
                            >
                                <span className={`block h-1.5 rounded-full transition-all duration-300 ${index === activeMobileIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/30'}`} />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}
