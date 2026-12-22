/**
 * MotionDesignShowcase — Hareketli Grafik & 2D/3D Animasyon Bölümü
 *
 * Layout: Masaüstünde 4+4 iki sıralı dinamik ızgara.
 * Mobilde tek aktif kart oynatmalı kaydırmalı carousel.
 */
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { m, useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { usePrefersReducedMotion, useIsMobileViewport } from '../../hooks'
import { MOTION_DESIGN_VIDEOS } from '../../data/mediaCatalog'

const MotionCard = memo(function MotionCard({ item, index, isMobileViewport, isMobileActive, t }) {
    const videoRef = useRef(null)
    const cardRef = useRef(null)
    const prefersReducedMotion = usePrefersReducedMotion()
    const isInView = useInView(cardRef, { amount: 0.3, once: false })
    const [isLoaded, setIsLoaded] = useState(index < 2)
    const [isHovered, setIsHovered] = useState(false)

    const shouldLoadSource = isMobileViewport ? isMobileActive : isLoaded
    const shouldPlay = !prefersReducedMotion && isInView && (!isMobileViewport || isMobileActive)

    useEffect(() => {
        if (isMobileViewport) {
            if (isInView && isMobileActive) setIsLoaded(true)
        } else if (isInView) {
            setIsLoaded(true)
        }
    }, [isInView, isMobileActive, isMobileViewport])

    useEffect(() => {
        if (!videoRef.current) return
        if (shouldPlay) {
            videoRef.current.play().catch(() => {})
        } else {
            videoRef.current.pause()
        }
    }, [shouldPlay])

    const translatedTitle = t(`motionDesign.items.${item.id}.title`, item.title)
    const translatedSub = t(`motionDesign.items.${item.id}.sub`, item.sub)

    return (
        <m.div
            ref={cardRef}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: [0.25, 1, 0.5, 1] }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="group relative flex-shrink-0 snap-center"
            style={isMobileViewport ? { width: '74vw', maxWidth: 260 } : {}}
        >
            <div
                className="relative w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-black transition-all duration-500 group-hover:border-white/25 group-hover:shadow-[0_8px_40px_rgba(0,0,0,0.6)]"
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
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent pointer-events-none" />

                <div className="absolute top-3 right-3 z-10">
                    <span className="text-[9px] font-mono text-white/25 tabular-nums">
                        {String(item.id).padStart(2, '0')}
                    </span>
                </div>

                <m.div
                    animate={{ scaleX: isHovered ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white/60 to-transparent origin-left pointer-events-none z-20"
                />

                <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                    <p className="text-[8px] font-mono uppercase tracking-widest text-white/40 mb-0.5">{translatedSub}</p>
                    <h4 className="text-xs sm:text-sm font-bold text-white leading-tight tracking-tight line-clamp-2">
                        {translatedTitle}
                    </h4>
                </div>
            </div>
        </m.div>
    )
})

export default function MotionDesignShowcase() {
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
        <section id="motion-design" className="relative w-full py-16 md:py-28 overflow-hidden">
            <div
                className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at center, rgba(147, 51, 234, 0.12) 0%, transparent 70%)' }}
            />

            <div className="relative mx-auto max-w-7xl px-4 md:px-8">
                <m.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mb-10 md:mb-16 flex flex-col items-center text-center md:flex-row md:items-end md:justify-between md:text-left gap-5 md:gap-4"
                >
                    <div>
                        <div className="flex items-center justify-center md:justify-start gap-3 md:gap-4 mb-2 md:mb-3">
                            <div className="w-8 md:w-12 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3))' }} />
                            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[#F2F2F2]">
                                {t('motionDesign.title')}
                            </h2>
                            <div className="w-8 h-[1px] md:hidden" style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.3), transparent)' }} />
                        </div>
                        <p className="text-sm text-white/50 font-mono md:ml-[64px]">
                            {t('motionDesign.subtitle')}
                        </p>
                    </div>

                    <div className="flex items-center justify-center md:justify-start gap-6 pb-1">
                        <div className="text-center">
                            <p className="text-xl md:text-2xl font-mono font-bold text-white/90">50+</p>
                            <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{t('motionDesign.stats.animations')}</p>
                        </div>
                        <div className="w-px h-8 bg-white/10" />
                        <div className="text-center">
                            <p className="text-xl md:text-2xl font-mono font-bold text-white/90">2D/3D</p>
                            <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{t('motionDesign.stats.motion')}</p>
                        </div>
                        <div className="w-px h-8 bg-white/10" />
                        <div className="text-center">
                            <p className="text-xl md:text-2xl font-mono font-bold text-white/90">4K</p>
                            <p className="text-[9px] font-mono text-white/40 uppercase tracking-wider">{t('motionDesign.stats.quality')}</p>
                        </div>
                    </div>
                </m.div>

                {isMobileViewport ? (
                    <>
                        <div
                            ref={scrollRef}
                            onScroll={handleMobileScroll}
                            className="touch-scroll-native flex gap-3 overflow-x-auto -mx-4 px-[13vw] pb-4 snap-x snap-mandatory scrollbar-hide"
                        >
                            {MOTION_DESIGN_VIDEOS.map((item, index) => (
                                <MotionCard
                                    key={item.id}
                                    item={item}
                                    index={index}
                                    isMobileViewport={isMobileViewport}
                                    isMobileActive={index === activeMobileIndex}
                                    t={t}
                                />
                            ))}
                        </div>
                        <div className="mt-2 flex items-center justify-center gap-1.5">
                            {MOTION_DESIGN_VIDEOS.map((item, index) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => scrollToMobileIndex(index)}
                                    aria-label={t(`motionDesign.items.${item.id}.title`, item.title)}
                                    className="flex h-6 items-center justify-center px-1"
                                >
                                    <span className={`block h-1.5 rounded-full transition-all duration-300 ${index === activeMobileIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/30'}`} />
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="mx-auto max-w-6xl grid grid-cols-3 gap-4 md:gap-5">
                        {MOTION_DESIGN_VIDEOS.map((item, index) => (
                            <MotionCard
                                key={item.id}
                                item={item}
                                index={index}
                                isMobileViewport={false}
                                isMobileActive={true}
                                t={t}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}
