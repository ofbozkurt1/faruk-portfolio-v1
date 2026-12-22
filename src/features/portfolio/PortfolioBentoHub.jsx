import { useState, useEffect, useRef, memo } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useIsMobileViewport, useNearViewport, usePrefersReducedMotion } from '../../hooks'
import { getImageAsset, getVideoAsset } from '../../config/media'
import {
    MOTION_DESIGN_VIDEOS,
    MOTION_POSTER_VIDEOS,
    VIDEO_EDIT_VIDEOS,
} from '../../data/mediaCatalog'

const imageEntry = (title, tag, basePath) => {
    const asset = getImageAsset(basePath, 'sm')
    return { title, tag, type: 'image', src: asset.webp, avifSrc: asset.avif }
}

const videoEntry = (title, tag, videoAsset) => ({
    title,
    tag,
    type: 'video',
    src: videoAsset.src,
    poster: videoAsset.poster,
})

const VISUAL_PROJECT_POOL_1 = [
    imageEntry('Novastra — Dijital Kimlik', 'Sosyal Medya Grid', 'projects/novastra/pst1'),
    imageEntry('Google Yorumlar — Kampanya', 'Reklam Tasarımı', 'projects/googleyorumlar/pst1'),
    imageEntry('VivaCar — Otomotiv Görseli', 'Kurumsal İletişim', 'projects/vivacar/pst1'),
]

const AD_CREATIVE_POOL_1 = [
    imageEntry('AURA — Premium Kulaklık', 'E-Ticaret Reklamı', 'ecommerce/aurakulaklik/pst4'),
    imageEntry('Velor — Lüks Saat Kampanyası', 'Lüks Reklam Kreatifi', 'ecommerce/velorsaat/pst1'),
    imageEntry('Lynxa Skin — Cilt Bakım', 'Kozmetik Kampanyası', 'ecommerce/lynxaskin/pst3'),
    imageEntry('Rox Hair — Profesyonel Seri', 'Performans Kreatifi', 'ecommerce/roxhair/pst1'),
]

const VERTICAL_VIDEO_EDIT_POOL = VIDEO_EDIT_VIDEOS.map((item) =>
    videoEntry(item.sub, item.tag, item)
)

const VERTICAL_MOTION_POOL = [
    videoEntry('Fever Party — Gece Kulübü', 'Hareketli Afiş', MOTION_POSTER_VIDEOS[2]),
    videoEntry('White Party — Sinematik Afiş', 'Festival Key Visual', MOTION_POSTER_VIDEOS[3]),
    videoEntry('Yener Çevik — Canlı Konser Afişi', 'Turne Afiş Tasarımı', MOTION_POSTER_VIDEOS[0]),
    videoEntry('DJ Aykut — Event Visual', 'Audio Reactive Motion', MOTION_POSTER_VIDEOS[1]),
]

const NEW_VERTICAL_SLOT_POOL = [
    videoEntry('Oğuz Utku — Ticari Mülk', 'Sosyal Video', getVideoAsset('videos/vault/export-10')),
    videoEntry('Bungalov Tanıtım — Mekan', 'Konsept Reel', getVideoAsset('videos/vault/export-03')),
    videoEntry('Ala 8 Mayıs — Alternatif Kesim', 'Video Edit', getVideoAsset('videos/vault/export-01')),
]

const MOTION_GRAPHICS_POOL = MOTION_DESIGN_VIDEOS.map((item) =>
    videoEntry(item.title, item.tag, item)
)

const SOCIAL_POST_POOL = [
    imageEntry('Adana Napoli — Gurme Lezzet', 'Gastronomi Serisi', 'projects/adananapoli/pst1'),
    imageEntry('Hacı Hakkı Usta — Kebap Sanatı', 'Restoran Kimliği', 'projects/hacihakkiusta/pst1'),
    imageEntry('Luna Mobilya — Modern Mekan', 'Katalog & Post', 'projects/luna-mobilya/pst4'),
]

const MosaicCard = memo(function MosaicCard({
    categoryName,
    items,
    interval = 5000,
    initialDelay = 0,
    targetSection = '#portfolio',
    isHubVisible = false,
    hasEverEnteredViewport = false,
    isMobileViewport = false,
    className = '',
}) {
    const [index, setIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const prefersReducedMotion = usePrefersReducedMotion()
    const timerRef = useRef(null)
    const videoRef = useRef(null)

    useEffect(() => {
        if (prefersReducedMotion || isHovered || !isHubVisible || items.length <= 1) {
            return undefined
        }

        const initialTimeout = setTimeout(() => {
            timerRef.current = setInterval(() => {
                setIndex((prev) => (prev + 1) % items.length)
            }, interval)
        }, initialDelay)

        return () => {
            clearTimeout(initialTimeout)
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [interval, initialDelay, isHovered, isHubVisible, items.length, prefersReducedMotion])

    const currentItem = items[index] || items[0]
    const shouldStreamVideo = currentItem.type === 'video' && !isMobileViewport

    useEffect(() => {
        const videoElement = videoRef.current
        if (!videoElement || !shouldStreamVideo) return

        if (isHubVisible && !prefersReducedMotion) {
            videoElement.play().catch(() => {})
        } else {
            videoElement.pause()
        }
    }, [currentItem.src, isHubVisible, prefersReducedMotion, shouldStreamVideo])

    const handleClick = () => {
        const target = document.querySelector(targetSection)
        if (target) {
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
        }
    }

    return (
        <div
            onClick={handleClick}
            onMouseEnter={() => !isMobileViewport && setIsHovered(true)}
            onMouseLeave={() => !isMobileViewport && setIsHovered(false)}
            className={`group relative w-full h-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c0c0c] cursor-pointer transition-all duration-500 hover:border-white/30 hover:shadow-[0_0_30px_rgba(255,255,255,0.03)] ${className}`}
        >
            <AnimatePresence mode="popLayout">
                <m.div
                    key={`${categoryName}-${index}`}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.65, ease: [0.25, 1, 0.5, 1] }}
                    className="absolute inset-0 w-full h-full"
                >
                    {shouldStreamVideo ? (
                        <video
                            ref={videoRef}
                            src={hasEverEnteredViewport && !prefersReducedMotion ? currentItem.src : undefined}
                            poster={currentItem.poster}
                            autoPlay={isHubVisible && !prefersReducedMotion}
                            muted
                            loop
                            playsInline
                            preload={hasEverEnteredViewport ? 'metadata' : 'none'}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : currentItem.type === 'video' ? (
                        <img
                            src={currentItem.poster}
                            alt={currentItem.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <picture className="block w-full h-full">
                            {currentItem.avifSrc && <source type="image/avif" srcSet={currentItem.avifSrc} />}
                            <img
                                src={currentItem.src}
                                alt={currentItem.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                        </picture>
                    )}
                </m.div>
            </AnimatePresence>

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent pointer-events-none" />

            <div className="absolute bottom-3 left-3 right-3 pointer-events-none z-10 flex items-end justify-between gap-2">
                <div className="space-y-0.5 max-w-[85%]">
                    <p className="text-[9px] font-mono uppercase tracking-widest text-white/50">
                        {currentItem.tag}
                    </p>
                    <h4 className="text-xs sm:text-sm font-semibold text-white/95 tracking-tight line-clamp-1 group-hover:text-white transition-colors">
                        {currentItem.title}
                    </h4>
                </div>

                <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white/50 group-hover:text-white group-hover:bg-white/20 transition-all flex-shrink-0">
                    <span className="text-[10px]">↗</span>
                </div>
            </div>
        </div>
    )
})

const MENU_CATEGORIES = [
    { num: '01', labelKey: 'portfolio.menu.motionPosters.label', tagKey: 'portfolio.menu.motionPosters.tag', target: '#motion-showcase' },
    { num: '02', labelKey: 'portfolio.menu.verticalVideo.label', tagKey: 'portfolio.menu.verticalVideo.tag', target: '#video-edit' },
    { num: '03', labelKey: 'portfolio.menu.adCreatives.label', tagKey: 'portfolio.menu.adCreatives.tag', target: '#ecommerce' },
    { num: '04', labelKey: 'portfolio.menu.socialGrid.label', tagKey: 'portfolio.menu.socialGrid.tag', target: '#portfolio-stack' },
]

const RotatingBadgeMenuCard = memo(function RotatingBadgeMenuCard() {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()

    const handleJump = (selector) => {
        const target = document.querySelector(selector)
        if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
    }

    return (
        <div className="relative w-full h-full overflow-hidden rounded-xl border border-white/[0.07] bg-[#070709] p-4 sm:p-4 flex flex-col justify-between gap-3 lg:gap-0 transition-all duration-500 hover:border-white/20 group">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.05] relative z-10">
                <span className="text-[10px] lg:text-[9px] font-mono uppercase tracking-[0.2em] text-white/60">
                    {t('portfolio.menuTitle', 'Keşif & Menü')}
                </span>
                <span className="text-[10px] lg:text-[9px] font-mono text-white/35 tracking-wider">
                    2026
                </span>
            </div>

            <div
                onClick={() => handleJump('#portfolio-stack')}
                className="group/cta relative z-10 overflow-hidden rounded-lg p-3 bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/20 cursor-pointer transition-all duration-300"
            >
                <div className="flex items-center justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                        <span className="text-[9px] font-mono uppercase tracking-widest text-white/40 block">
                            {t('portfolio.quickExplore', 'HIZLI KEŞİF')}
                        </span>
                        <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5 truncate">
                            {t('portfolio.viewFullGallery', 'Tüm Galeriyi Gör')}
                            <span className="text-white/40 group-hover/cta:text-white transition-colors">→</span>
                        </h4>
                        <p className="text-[10px] text-white/45 font-mono truncate">
                            {t('portfolio.selectedProjects', '100+ Seçili Proje')}
                        </p>
                    </div>

                    <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center flex-shrink-0">
                        <m.div
                            animate={prefersReducedMotion ? { rotate: 0 } : { rotate: 360 }}
                            transition={prefersReducedMotion ? { duration: 0 } : { repeat: Infinity, duration: 10, ease: 'linear' }}
                            className="absolute inset-0 w-full h-full pointer-events-none"
                        >
                            <svg viewBox="0 0 100 100" className="w-full h-full">
                                <path
                                    id="circleTextPath"
                                    d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0"
                                    fill="none"
                                />
                                <text className="text-[9px] font-mono tracking-[0.25em] uppercase fill-white/50 group-hover/cta:fill-white/80 transition-colors">
                                    <textPath href="#circleTextPath" startOffset="0%">
                                        {t('portfolio.circleText', '• PROJELERİ İNCELE • TÜM İŞLER')}
                                    </textPath>
                                </text>
                            </svg>
                        </m.div>

                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center transition-all duration-300 group-hover/cta:scale-110 group-hover/cta:bg-white group-hover/cta:border-white shadow-sm">
                            <svg
                                className="w-3.5 h-3.5 text-white group-hover/cta:text-black transition-colors"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 19L5 5m14 14V9m0 10H9"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 relative z-10">
                <div className="px-2 py-1.5 rounded-lg bg-white/[0.015] border border-white/[0.04] text-center">
                    <span className="block text-xs font-mono font-bold text-white/90">100+</span>
                    <span className="block text-[8px] font-mono text-white/40 uppercase tracking-wider">{t('portfolio.stats.projects', 'Proje')}</span>
                </div>
                <div className="px-2 py-1.5 rounded-lg bg-white/[0.015] border border-white/[0.04] text-center">
                    <span className="block text-xs font-mono font-bold text-white/90">40+</span>
                    <span className="block text-[8px] font-mono text-white/40 uppercase tracking-wider">{t('portfolio.stats.clients', 'Müşteri')}</span>
                </div>
                <div className="px-2 py-1.5 rounded-lg bg-white/[0.015] border border-white/[0.04] text-center">
                    <span className="block text-xs font-mono font-bold text-white/90">04</span>
                    <span className="block text-[8px] font-mono text-white/40 uppercase tracking-wider">{t('portfolio.stats.categories', 'Kategori')}</span>
                </div>
            </div>

            <div className="space-y-1.5 lg:space-y-1 relative z-10 pt-0.5">
                {MENU_CATEGORIES.map((cat) => (
                    <button
                        key={cat.num}
                        type="button"
                        onClick={() => handleJump(cat.target)}
                        className="group/item w-full min-h-[38px] lg:min-h-0 px-3 lg:px-2.5 py-2 lg:py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04] hover:border-white/15 flex items-center justify-between transition-all duration-300"
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] lg:text-[9px] font-mono text-white/30 group-hover/item:text-white/60 transition-colors">
                                {cat.num}
                            </span>
                            <span className="text-xs font-medium text-white/80 group-hover/item:text-white tracking-tight truncate transition-colors">
                                {t(cat.labelKey)}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[8px] font-mono text-white/35 group-hover/item:text-white/60 uppercase tracking-wider hidden sm:inline transition-colors">
                                {t(cat.tagKey)}
                            </span>
                            <span className="text-[10px] text-white/30 group-hover/item:text-white transition-all transform group-hover/item:translate-x-0.5">
                                →
                            </span>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    )
})

export default function PortfolioBentoHub() {
    const { t } = useTranslation()
    const isMobileViewport = useIsMobileViewport()
    const { ref: hubRef, isNearViewport: isHubVisible } = useNearViewport({
        rootMargin: '250px 0px',
        threshold: 0.05,
        once: false,
    })
    const [hasEverEnteredViewport, setHasEverEnteredViewport] = useState(false)

    useEffect(() => {
        if (isHubVisible) {
            setHasEverEnteredViewport(true)
        }
    }, [isHubVisible])

    return (
        <div ref={hubRef} className="relative pt-2 pb-10 md:pt-6 md:pb-24 overflow-hidden w-full max-w-7xl mx-auto">
            <m.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="mb-8 md:mb-16 lg:mb-20 text-center"
            >
                <div className="flex items-center justify-center gap-4 md:gap-6 mb-2">
                    <div className="w-10 md:w-[60px] h-px bg-gradient-to-r from-transparent to-white/30" />
                    <h2 className="text-3xl md:text-6xl font-bold tracking-tight text-[#F2F2F2]">
                        {t('portfolio.title', 'Portfolyo')}
                    </h2>
                    <div className="w-10 md:w-[60px] h-px bg-gradient-to-r from-white/30 to-transparent" />
                </div>
                <p className="text-xs sm:text-sm text-white/50 font-medium">
                    {t('portfolio.hubSubtitle', 'Fikirden ekrana: görsel, video ve hareket.')}
                </p>
            </m.div>

            <m.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3 items-stretch"
            >
                <div className="col-span-12 lg:col-span-6 flex flex-col gap-2.5 sm:gap-3">
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="w-full aspect-[4/5]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.visualProject', 'Görsel proje')}
                                items={VISUAL_PROJECT_POOL_1}
                                interval={4800}
                                initialDelay={0}
                                targetSection="#portfolio-stack"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                        <div className="w-full aspect-[4/5]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.adCreative', 'Reklam kreatifi')}
                                items={AD_CREATIVE_POOL_1}
                                interval={5400}
                                initialDelay={1000}
                                targetSection="#ecommerce"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="w-full aspect-[9/16]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.verticalShowcase', 'Dikey vitrin')}
                                items={NEW_VERTICAL_SLOT_POOL}
                                interval={5200}
                                initialDelay={1500}
                                targetSection="#videos"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                        <div className="w-full aspect-[9/16]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.motionGraphics', 'Hareketli grafikler')}
                                items={MOTION_GRAPHICS_POOL}
                                interval={4800}
                                initialDelay={2500}
                                targetSection="#motion-design"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-span-12 lg:col-span-6 flex flex-col gap-2.5 sm:gap-3">
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="w-full aspect-[9/16]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.verticalVideoEdit', 'Dikey video edit')}
                                items={VERTICAL_VIDEO_EDIT_POOL}
                                interval={5200}
                                initialDelay={600}
                                targetSection="#video-edit"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                        <div className="w-full aspect-[9/16]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.verticalMotionPoster', 'Dik motion afiş')}
                                items={VERTICAL_MOTION_POOL}
                                interval={5800}
                                initialDelay={1600}
                                targetSection="#motion-showcase"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3">
                        <div className="w-full aspect-[4/5]">
                            <MosaicCard
                                categoryName={t('portfolio.mosaic.socialMedia', 'Sosyal medya')}
                                items={SOCIAL_POST_POOL}
                                interval={5000}
                                initialDelay={800}
                                targetSection="#portfolio-stack"
                                isHubVisible={isHubVisible}
                                hasEverEnteredViewport={hasEverEnteredViewport}
                                isMobileViewport={isMobileViewport}
                            />
                        </div>
                        <div className="w-full lg:aspect-[4/5]">
                            <RotatingBadgeMenuCard />
                        </div>
                    </div>
                </div>
            </m.div>
        </div>
    )
}
