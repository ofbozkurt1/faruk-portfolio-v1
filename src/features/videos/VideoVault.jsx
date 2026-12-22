/**
 * VideoVault Component
 * Mobile: Tabbed/Swipe carousel
 * Desktop: Center-focus carousel with scoped video loading
 */

import { useRef, useEffect, memo, useState, useMemo, useCallback } from 'react'
import { m, useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { getAdaptiveRootMargin, useIsMobileViewport, usePrefersReducedMotion } from '../../hooks'
import { VIDEO_VAULT_VIDEOS } from '../../data/mediaCatalog'

const VideoCard = memo(function VideoCard({
    forceLoad = false,
    isActive = false,
    isMobileViewport,
    video,
}) {
    const prefersReducedMotion = usePrefersReducedMotion()
    const ref = useRef(null)
    const videoRef = useRef(null)
    const [shouldLoad, setShouldLoad] = useState(forceLoad)
    const viewportMargin = isMobileViewport
        ? '300px 0px'
        : getAdaptiveRootMargin('200px 0px', '300px 0px')
    const isInView = useInView(ref, { amount: 0.35, margin: viewportMargin })
    const shouldAttachSource = !prefersReducedMotion && shouldLoad

    useEffect(() => {
        if (prefersReducedMotion) {
            setShouldLoad(false)
            return
        }
        if (forceLoad || isInView) {
            setShouldLoad(true)
        }
    }, [forceLoad, isInView, prefersReducedMotion])

    useEffect(() => {
        if (!videoRef.current) return
        if (prefersReducedMotion) {
            videoRef.current.pause()
            return
        }
        if (isMobileViewport) {
            if (isActive && shouldLoad) {
                videoRef.current.play().catch(() => { })
                return
            }
            videoRef.current.pause()
            return
        }
        if (isInView) {
            videoRef.current.play().catch(() => { })
        } else {
            videoRef.current.pause()
        }
    }, [isActive, isInView, isMobileViewport, prefersReducedMotion, shouldLoad])

    useEffect(() => () => {
        if (videoRef.current) {
            videoRef.current.pause()
        }
    }, [])

    return (
        <div
            ref={ref}
            style={{
                position: 'relative',
                aspectRatio: '9/16',
                borderRadius: 20,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(0,0,0,0.3)',
                cursor: 'pointer',
                transform: 'translateZ(0)',
            }}
        >
            <video
                ref={videoRef}
                src={shouldAttachSource ? video.src : undefined}
                poster={video.poster}
                autoPlay={shouldAttachSource && isActive}
                controls={false}
                muted
                loop
                playsInline
                preload={shouldAttachSource ? (isMobileViewport ? 'metadata' : 'auto') : 'none'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '60px 20px 20px',
                    background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    gap: '12px',
                }}
            >
                <span
                    style={{
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                        fontSize: 11,
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: 'rgba(255,255,255,0.8)',
                    }}
                >
                    {video.title}
                </span>
            </div>
            <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: (isMobileViewport ? isActive : isInView) ? 0 : 1 }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(0,0,0,0.5)',
                    pointerEvents: 'none',
                }}
            >
                <div
                    style={{
                        width: 50,
                        height: 50,
                        borderRadius: '50%',
                        border: '2px solid rgba(255,255,255,0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <div
                        style={{
                            width: 0,
                            height: 0,
                            borderLeft: '14px solid white',
                            borderTop: '9px solid transparent',
                            borderBottom: '9px solid transparent',
                            marginLeft: 4,
                        }}
                    />
                </div>
            </m.div>
        </div>
    )
})

function MobileVideoCarousel({ groups, isMobileViewport }) {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()
    const scrollRef = useRef(null)
    const [activeIndex, setActiveIndex] = useState(0)
    const isPausedRef = useRef(false)
    const isProgrammaticScrollRef = useRef(false)
    const scrollTimeoutRef = useRef(null)
    const pauseTimeoutRef = useRef(null)

    const allVideos = useMemo(
        () =>
            groups.flatMap((group, groupIdx) =>
                group.videos.map((video) => ({ ...video, groupIdx, groupLabel: group.tabLabel }))
            ),
        [groups]
    )

    const activeCategory = allVideos[activeIndex]?.groupIdx || 0

    const categoryStartIndex = useMemo(
        () =>
            groups.map((_, idx) => {
                let count = 0
                for (let i = 0; i < idx; i++) {
                    count += groups[i].videos.length
                }
                return count
            }),
        [groups]
    )

    const scrollToIndex = useCallback((index) => {
        if (!scrollRef.current) return
        const container = scrollRef.current
        const videoWidth = container.offsetWidth
        container.scrollTo({
            left: index * videoWidth,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
        })
    }, [prefersReducedMotion])

    const handleTabClick = useCallback((categoryIdx) => {
        if (pauseTimeoutRef.current) {
            clearTimeout(pauseTimeoutRef.current)
        }

        isPausedRef.current = true
        isProgrammaticScrollRef.current = true

        const startIdx = categoryStartIndex[categoryIdx]
        setActiveIndex(startIdx)
        scrollToIndex(startIdx)

        pauseTimeoutRef.current = setTimeout(() => {
            isPausedRef.current = false
            isProgrammaticScrollRef.current = false
            pauseTimeoutRef.current = null
        }, 8000)
    }, [categoryStartIndex, scrollToIndex])

    const handleScroll = useCallback(() => {
        if (!scrollRef.current) return
        if (isProgrammaticScrollRef.current) return
        if (scrollTimeoutRef.current) return

        scrollTimeoutRef.current = setTimeout(() => {
            scrollTimeoutRef.current = null

            if (!scrollRef.current) return
            const container = scrollRef.current
            const videoWidth = container.offsetWidth
            const scrollLeft = container.scrollLeft
            const newIndex = Math.round(scrollLeft / videoWidth)

            if (newIndex !== activeIndex && newIndex >= 0 && newIndex < allVideos.length) {
                setActiveIndex(newIndex)
            }
        }, 150)
    }, [activeIndex, allVideos.length])

    const handleTouchStart = useCallback(() => {
        isPausedRef.current = true
    }, [])

    const handleTouchEnd = useCallback(() => {
        if (pauseTimeoutRef.current) {
            clearTimeout(pauseTimeoutRef.current)
        }

        pauseTimeoutRef.current = setTimeout(() => {
            isPausedRef.current = false
            pauseTimeoutRef.current = null
        }, 8000)
    }, [])

    const goToPrev = useCallback(() => {
        if (pauseTimeoutRef.current) {
            clearTimeout(pauseTimeoutRef.current)
        }

        isPausedRef.current = true

        const prev = activeIndex > 0 ? activeIndex - 1 : allVideos.length - 1
        setActiveIndex(prev)
        scrollToIndex(prev)

        pauseTimeoutRef.current = setTimeout(() => {
            isPausedRef.current = false
            pauseTimeoutRef.current = null
        }, 8000)
    }, [activeIndex, allVideos.length, scrollToIndex])

    const goToNext = useCallback(() => {
        if (pauseTimeoutRef.current) {
            clearTimeout(pauseTimeoutRef.current)
        }

        isPausedRef.current = true

        const next = (activeIndex + 1) % allVideos.length
        setActiveIndex(next)
        scrollToIndex(next)

        pauseTimeoutRef.current = setTimeout(() => {
            isPausedRef.current = false
            pauseTimeoutRef.current = null
        }, 8000)
    }, [activeIndex, allVideos.length, scrollToIndex])

    useEffect(() => () => {
        if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
        if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current)
    }, [])

    return (
        <div className="md:hidden">
            <div className="flex justify-center mb-6">
                <div className="flex gap-1 p-1 rounded-full bg-zinc-900 border border-white/10">
                    {groups.map((group, idx) => (
                        <button
                            key={group.id}
                            type="button"
                            onClick={() => handleTabClick(idx)}
                            className={`relative min-h-[44px] px-4 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all duration-300 ${
                                activeCategory === idx ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'
                            }`}
                            style={{ WebkitTapHighlightColor: 'transparent' }}
                        >
                            {group.tabLabel}
                        </button>
                    ))}
                </div>
            </div>

            <div className="relative w-full">
                <div
                    ref={scrollRef}
                    onScroll={handleScroll}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="touch-scroll-native flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-4"
                >
                    {allVideos.map((video, idx) => {
                        const isActive = idx === activeIndex

                        return (
                            <div key={video.id} className="flex-shrink-0 snap-center w-full px-1">
                                <VideoCard
                                    forceLoad={isActive}
                                    isActive={isActive}
                                    isMobileViewport={isMobileViewport}
                                    video={video}
                                />
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-3 px-4">
                <button
                    type="button"
                    onClick={goToPrev}
                    aria-label={t('videoShowcase.previousVideo')}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-white/80 transition-transform active:scale-90"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 18l-6-6 6-6" />
                    </svg>
                </button>

                <div className="flex h-11 min-w-[108px] items-center justify-center rounded-full border border-white/10 bg-zinc-900 px-5 font-mono text-xs tracking-[0.2em] text-white/80 tabular-nums">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(allVideos.length).padStart(2, '0')}
                </div>

                <button
                    type="button"
                    onClick={goToNext}
                    aria-label={t('videoShowcase.nextVideo')}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-white/80 transition-transform active:scale-90"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18l6-6-6-6" />
                    </svg>
                </button>
            </div>
        </div>
    )
}

const DESKTOP_CAROUSEL_VARIANTS = {
    hiddenLeft: { left: '-15%', x: '-50%', y: '-50%', scale: 0.72, opacity: 0, zIndex: 0 },
    left: { left: '20%', x: '-50%', y: '-50%', scale: 0.82, opacity: 0.55, zIndex: 1 },
    center: { left: '50%', x: '-50%', y: '-50%', scale: 1, opacity: 1, zIndex: 3 },
    right: { left: '80%', x: '-50%', y: '-50%', scale: 0.82, opacity: 0.55, zIndex: 1 },
    hiddenRight: { left: '115%', x: '-50%', y: '-50%', scale: 0.72, opacity: 0, zIndex: 0 },
}

function getDesktopCarouselPosition(index, activeIndex, itemCount) {
    let offset = index - activeIndex

    if (offset > itemCount / 2) offset -= itemCount
    if (offset < -itemCount / 2) offset += itemCount

    if (offset === -1) return 'left'
    if (offset === 0) return 'center'
    if (offset === 1) return 'right'
    return offset < -1 ? 'hiddenLeft' : 'hiddenRight'
}

const DesktopCarouselVideo = memo(function DesktopCarouselVideo({
    isActivated,
    isPlaybackActive,
    position,
    prefersReducedMotion,
    video,
}) {
    const videoRef = useRef(null)
    const isVisible = position === 'left' || position === 'center' || position === 'right'
    const shouldAttachSource = isActivated && !prefersReducedMotion
    const shouldPlay = shouldAttachSource && isPlaybackActive && isVisible
    const isActive = position === 'center'

    useEffect(() => {
        const videoElement = videoRef.current
        if (!videoElement) return

        if (shouldPlay) {
            videoElement.play().catch(() => { })
            return
        }

        videoElement.pause()
    }, [shouldPlay])

    return (
        <m.article
            initial={false}
            animate={position}
            variants={DESKTOP_CAROUSEL_VARIANTS}
            transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden={!isVisible}
            className={[
                'absolute left-1/2 top-1/2 aspect-[9/16] w-[32vw] min-w-[250px] max-w-[380px] overflow-hidden rounded-md bg-[#090909] transform-gpu',
                isVisible ? 'pointer-events-auto will-change-transform' : 'pointer-events-none',
                isActive
                    ? 'shadow-[0_30px_85px_rgba(0,0,0,0.72),inset_0_0_0_1px_rgba(255,255,255,0.10)]'
                    : 'shadow-[0_24px_70px_rgba(0,0,0,0.58),inset_0_0_0_1px_rgba(255,255,255,0.06)]',
            ].join(' ')}
        >
            <video
                ref={videoRef}
                className={`h-full w-full ${isActive ? 'object-contain object-center' : 'object-cover object-center'}`}
                src={shouldAttachSource ? video.src : undefined}
                poster={video.poster}
                autoPlay={shouldPlay}
                muted
                loop
                playsInline
                preload={shouldAttachSource ? 'metadata' : 'none'}
                onCanPlay={() => {
                    if (shouldPlay) {
                        videoRef.current?.play().catch(() => { })
                    }
                }}
            />
            {!isActive && (
                <div className="pointer-events-none absolute inset-0 bg-black/35 transition-opacity duration-500" />
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-5 pb-5 pt-20">
                <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-white/45">
                    {video.groupLabel}
                </span>
                <span className="mt-1 block text-sm font-medium text-white/90">
                    {video.title}
                </span>
            </div>
        </m.article>
    )
})

function DesktopVideoCarousel({ groups, isMobileViewport }) {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()
    const carouselRef = useRef(null)
    const backgroundPreloadCancelledRef = useRef(false)
    const backgroundPreloadCompletedRef = useRef(false)
    const transitionTimeoutRef = useRef(null)
    const isTransitioningRef = useRef(false)
    const [activeIndex, setActiveIndex] = useState(1)
    const [activatedVideoIds, setActivatedVideoIds] = useState(() => new Set())
    const [isPaused, setIsPaused] = useState(false)
    const [isPageVisible, setIsPageVisible] = useState(() => document.visibilityState === 'visible')
    const isNearViewport = useInView(carouselRef, { amount: 0.08, margin: '350px 0px' })
    const isInViewport = useInView(carouselRef, { amount: 0.2, margin: '0px' })
    const allVideos = useMemo(
        () =>
            groups.flatMap((group) =>
                group.videos.map((video) => ({ ...video, groupLabel: group.tabLabel }))
            ),
        [groups]
    )

    const navigate = useCallback((step) => {
        if (allVideos.length < 2 || isTransitioningRef.current) return

        setActiveIndex((current) => (current + step + allVideos.length) % allVideos.length)

        if (prefersReducedMotion) return

        isTransitioningRef.current = true
        transitionTimeoutRef.current = window.setTimeout(() => {
            isTransitioningRef.current = false
            transitionTimeoutRef.current = null
        }, 680)
    }, [allVideos.length, prefersReducedMotion])

    const goToPrevious = useCallback(() => navigate(-1, true), [navigate])
    const goToNext = useCallback(() => navigate(1, true), [navigate])

    useEffect(() => {
        const handleVisibilityChange = () => {
            setIsPageVisible(document.visibilityState === 'visible')
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
    }, [])

    useEffect(() => {
        if (isNearViewport) {
            backgroundPreloadCancelledRef.current = true
            return undefined
        }

        if (
            backgroundPreloadCancelledRef.current ||
            backgroundPreloadCompletedRef.current ||
            isMobileViewport ||
            prefersReducedMotion ||
            allVideos.length === 0
        ) {
            return undefined
        }

        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
        const isConstrainedConnection = connection?.saveData === true ||
            connection?.effectiveType === 'slow-2g' ||
            connection?.effectiveType === '2g'

        if (isConstrainedConnection) return undefined

        let idleCallbackId = null
        let idleFallbackId = null
        let isCancelled = false

        const activateInitialVideos = () => {
            if (isCancelled || backgroundPreloadCancelledRef.current) return

            const initialVideoIds = allVideos.slice(0, 3).map((video) => video.id)
            setActivatedVideoIds((previous) => {
                const next = new Set(previous)
                initialVideoIds.forEach((videoId) => next.add(videoId))
                return next
            })
            backgroundPreloadCompletedRef.current = true
        }

        const delayId = window.setTimeout(() => {
            if (isCancelled || backgroundPreloadCancelledRef.current) return

            const currentConnection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
            const shouldSkipPreload = currentConnection?.saveData === true ||
                currentConnection?.effectiveType === 'slow-2g' ||
                currentConnection?.effectiveType === '2g'

            if (shouldSkipPreload) return

            if (typeof window.requestIdleCallback === 'function') {
                idleCallbackId = window.requestIdleCallback(activateInitialVideos, { timeout: 2000 })
                return
            }

            idleFallbackId = window.setTimeout(activateInitialVideos, 0)
        }, 6000)

        return () => {
            isCancelled = true
            window.clearTimeout(delayId)
            if (idleCallbackId !== null && typeof window.cancelIdleCallback === 'function') {
                window.cancelIdleCallback(idleCallbackId)
            }
            if (idleFallbackId !== null) {
                window.clearTimeout(idleFallbackId)
            }
        }
    }, [allVideos, isMobileViewport, isNearViewport, prefersReducedMotion])

    useEffect(() => {
        if (!isNearViewport || prefersReducedMotion || allVideos.length === 0) return

        const visibleIndexes = [
            (activeIndex - 1 + allVideos.length) % allVideos.length,
            activeIndex,
            (activeIndex + 1) % allVideos.length,
        ]

        setActivatedVideoIds((previous) => {
            const next = new Set(previous)
            let changed = false

            visibleIndexes.forEach((index) => {
                const videoId = allVideos[index].id
                if (!next.has(videoId)) {
                    next.add(videoId)
                    changed = true
                }
            })

            return changed ? next : previous
        })
    }, [activeIndex, allVideos, isNearViewport, prefersReducedMotion])

    useEffect(() => {
        if (
            !isInViewport ||
            !isPageVisible ||
            prefersReducedMotion ||
            isPaused ||
            allVideos.length < 2
        ) {
            return undefined
        }

        const timeoutId = window.setTimeout(() => {
            setActiveIndex((current) => (current + 1) % allVideos.length)
        }, 4000)
        return () => window.clearTimeout(timeoutId)
    }, [activeIndex, allVideos.length, isInViewport, isPageVisible, isPaused, prefersReducedMotion])

    useEffect(() => () => {
        if (transitionTimeoutRef.current) {
            window.clearTimeout(transitionTimeoutRef.current)
        }
    }, [])

    return (
        <div
            ref={carouselRef}
            className="hidden md:block"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div className="relative min-h-[690px]">
                <div className="absolute inset-0 overflow-hidden">
                    {allVideos.map((video, index) => (
                        <DesktopCarouselVideo
                            key={video.id}
                            isActivated={activatedVideoIds.has(video.id)}
                            isPlaybackActive={isInViewport && isPageVisible}
                            position={getDesktopCarouselPosition(index, activeIndex, allVideos.length)}
                            prefersReducedMotion={prefersReducedMotion}
                            video={video}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={goToPrevious}
                    aria-label={t('videoShowcase.previousVideo')}
                    title={t('videoShowcase.previousVideo')}
                    className="absolute -left-2 top-1/2 z-10 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white/75 transition-colors hover:border-white/45 hover:bg-black hover:text-white"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M15 18l-6-6 6-6" />
                    </svg>
                </button>

                <button
                    type="button"
                    onClick={goToNext}
                    aria-label={t('videoShowcase.nextVideo')}
                    title={t('videoShowcase.nextVideo')}
                    className="absolute -right-2 top-1/2 z-10 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white/75 transition-colors hover:border-white/45 hover:bg-black hover:text-white"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 18l6-6-6-6" />
                    </svg>
                </button>
            </div>

            <div className="mt-8 flex items-center justify-center" aria-hidden="true">
                <div className="flex items-center gap-2">
                    {allVideos.map((video, index) => (
                        <span
                            key={video.id}
                            className={`h-1.5 rounded-full transition-all duration-300 ${activeIndex === index ? 'w-7 bg-white' : 'w-1.5 bg-white/25'}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

export default function VideoVault() {
    const { t } = useTranslation()
    const isMobileViewport = useIsMobileViewport()

    const groups = useMemo(() => [
        {
            id: 'showcase',
            tabLabel: t('videoShowcase.eyebrow'),
            videos: VIDEO_VAULT_VIDEOS.map((video) => ({
                ...video,
                title: t(video.titleKey),
            })),
        },
    ], [t])

    return (
        <section className="pt-0 pb-10 md:pb-32 md:pt-12 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <m.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-6 md:mb-12"
                >
                    <div className="flex items-center justify-center gap-3 md:gap-6 mb-1 md:mb-4">
                        <div className="w-12 md:w-[60px] h-[1px] bg-gradient-to-r from-transparent to-white/30" />
                        <h2 className="text-2xl md:text-5xl font-bold tracking-tight text-[#F2F2F2]">
                            {t('videoShowcase.title')}
                        </h2>
                        <div className="w-12 md:w-[60px] h-[1px] bg-gradient-to-r from-white/30 to-transparent" />
                    </div>
                    <p className="mx-auto hidden max-w-2xl text-sm leading-relaxed text-white/50 md:block md:text-base">
                        {t('videoShowcase.description')}
                    </p>
                </m.div>

                {isMobileViewport ? (
                    <MobileVideoCarousel groups={groups} isMobileViewport={isMobileViewport} />
                ) : (
                    <DesktopVideoCarousel groups={groups} isMobileViewport={isMobileViewport} />
                )}
            </div>
        </section>
    )
}
