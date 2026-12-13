/**
 * GridView Component - Case Study Format
 * Premium project detail modal with meta section and responsive AVIF/WebP image gallery.
 */

import { memo, useCallback, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import ResponsiveImage from '../../components/ui/ResponsiveImage'
import { Footer } from '../../components/layout'
import { getAdaptiveRootMargin, useNearViewport, usePrefersReducedMotion } from '../../hooks'
import { getImageAsset } from '../../config/media'
import { PROJECT_MEDIA } from '../../data/mediaCatalog'

function CloseIcon({ className }) {
    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            focusable="false"
            height="16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="16"
        >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
        </svg>
    )
}

const toolIcons = {
    illustrator: '/gorseller/iconlar/illustrator.svg',
    photoshop: '/gorseller/iconlar/photoshop.svg',
    aftereffects: '/gorseller/iconlar/after-effects.svg',
    premiere: '/gorseller/iconlar/premiere-pro.svg',
    figma: '/gorseller/iconlar/pen-tool.svg',
}

const BLANK_IMAGE_SRC = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='

const MetaItem = memo(function MetaItem({ label, value, delay = 0, brandColor = '#9333EA' }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            style={{ position: 'relative', cursor: 'default' }}
        >
            <span
                style={{
                    display: 'block',
                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                    fontSize: 10,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: brandColor,
                    marginBottom: 10,
                    opacity: 0.9,
                }}
            >
                {label}
            </span>
            <span
                style={{
                    fontSize: 16,
                    color: '#F2F2F2',
                    fontWeight: 500,
                }}
            >
                {value}
            </span>
        </motion.div>
    )
})

const DeferredResponsiveImage = memo(function DeferredResponsiveImage({
    src,
    avifSrc,
    alt,
    priority = false,
    style,
}) {
    const { ref, isNearViewport } = useNearViewport({
        rootMargin: getAdaptiveRootMargin('200px 0px', '300px 0px'),
        threshold: 0.01,
        once: true,
        initialInView: priority,
    })

    return (
        <div ref={ref} style={{ width: '100%', height: '100%' }}>
            <ResponsiveImage
                src={isNearViewport ? src : BLANK_IMAGE_SRC}
                avifSrc={isNearViewport ? avifSrc : undefined}
                alt={alt}
                priority={priority}
                style={style}
            />
        </div>
    )
})

const ImageCard = memo(function ImageCard({ src, avifSrc, alt, index, className }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px' }}
            transition={{ duration: 0.6, delay: index * 0.05 }}
            whileHover={{ y: -8 }}
            whileTap={{ y: -8 }}
            style={{
                borderRadius: 16,
                overflow: 'hidden',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
            }}
        >
            <DeferredResponsiveImage
                src={src}
                avifSrc={avifSrc}
                alt={alt}
                priority={index < 4}
                style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                }}
            />
        </motion.div>
    )
})

const CombinedTripleCard = memo(function CombinedTripleCard({ src, avifSrc, alt, index, aspectClass, sliceWidth, sliceHeight, className }) {
    const positions = ['left', 'center', 'right']
    const { ref, isNearViewport } = useNearViewport({
        rootMargin: getAdaptiveRootMargin('200px 0px', '300px 0px'),
        threshold: 0.01,
        once: true,
        initialInView: index < 2,
    })

    return (
        <motion.div
            ref={ref}
            className={className}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px' }}
            transition={{ duration: 0.6, delay: index * 0.05 }}
            whileHover={{ y: -8 }}
            style={{
                borderRadius: 16,
                overflow: 'hidden',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
            }}
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
                {positions.map((position, sliceIndex) => (
                    <div key={`${position}-${sliceIndex}`} className={`relative ${aspectClass} overflow-hidden`}>
                        <picture>
                            {isNearViewport && avifSrc && <source type="image/avif" srcSet={avifSrc} />}
                            <img
                                src={isNearViewport ? src : BLANK_IMAGE_SRC}
                                alt={`${alt} Slice ${sliceIndex + 1}`}
                                loading="lazy"
                                decoding="async"
                                fetchPriority={index < 2 ? 'high' : 'low'}
                                width={sliceWidth}
                                height={sliceHeight}
                                className={[
                                    'h-full w-full object-cover',
                                    position === 'left' ? 'object-left' : position === 'right' ? 'object-right' : 'object-center',
                                ].join(' ')}
                                style={{ display: 'block' }}
                            />
                        </picture>
                    </div>
                ))}
            </div>
        </motion.div>
    )
})

function GridViewContent({ project, onClose }) {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()
    const {
        id,
        title,
        category,
        year,
        description,
        client,
        role,
        techStack = [],
        brandColor,
    } = project

    const projectKey = `projects.${id}`
    const translatedTitle = t(`${projectKey}.title`, title)
    const translatedCategory = t(`${projectKey}.category`, category)
    const translatedRole = t(`${projectKey}.role`, role)
    const translatedDescription = t(`${projectKey}.description`, description)
    const translatedYear = t(`${projectKey}.year`, year)

    const projectMedia = PROJECT_MEDIA[id] || null

    const postItems = useMemo(() => {
        if (!projectMedia) return []
        const postPaths = projectMedia.posts || []

        if (projectMedia.postOrder) {
            return projectMedia.postOrder
                .map((entry) => {
                    if (typeof entry === 'number') {
                        const basePath = postPaths[entry - 1]
                        if (!basePath) return null
                        const asset = getImageAsset(basePath, 'lg')
                        return {
                            type: 'post',
                            combined: false,
                            postNumber: entry,
                            src: asset.webp,
                            avifSrc: asset.avif,
                        }
                    }

                    if (entry && entry.combined && entry.basePath) {
                        const asset = getImageAsset(entry.basePath, 'lg')
                        return {
                            type: entry.type,
                            combined: true,
                            src: asset.webp,
                            avifSrc: asset.avif,
                        }
                    }

                    return null
                })
                .filter(Boolean)
        }

        return postPaths.map((basePath, idx) => {
            const asset = getImageAsset(basePath, 'lg')
            return {
                type: 'post',
                combined: false,
                postNumber: idx + 1,
                src: asset.webp,
                avifSrc: asset.avif,
            }
        })
    }, [projectMedia])

    const storyItems = useMemo(() => {
        if (!projectMedia) return []
        const storyPaths = projectMedia.stories || []

        if (projectMedia.storyOrder) {
            return projectMedia.storyOrder
                .map((entry) => {
                    if (typeof entry === 'number') {
                        const basePath = storyPaths[entry - 1]
                        if (!basePath) return null
                        const asset = getImageAsset(basePath, 'lg')
                        return {
                            type: 'story',
                            combined: false,
                            storyNumber: entry,
                            src: asset.webp,
                            avifSrc: asset.avif,
                        }
                    }

                    if (entry && entry.combined && entry.basePath) {
                        const asset = getImageAsset(entry.basePath, 'lg')
                        return {
                            type: entry.type,
                            combined: true,
                            src: asset.webp,
                            avifSrc: asset.avif,
                        }
                    }

                    return null
                })
                .filter(Boolean)
        }

        return storyPaths.map((basePath, idx) => {
            const asset = getImageAsset(basePath, 'lg')
            return {
                type: 'story',
                combined: false,
                storyNumber: idx + 1,
                src: asset.webp,
                avifSrc: asset.avif,
            }
        })
    }, [projectMedia])

    const singleStoryItems = useMemo(
        () => storyItems.filter((item) => !item.combined),
        [storyItems]
    )
    const combinedStoryItems = useMemo(
        () => storyItems.filter((item) => item.combined),
        [storyItems]
    )

    const stopLenisEventPropagation = useCallback((event) => {
        event.stopPropagation()
    }, [])

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [onClose])

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] h-[100dvh] w-screen overflow-y-scroll overflow-x-hidden bg-[#0a0a0a] overscroll-y-none pointer-events-auto"
            data-lenis-prevent="true"
            onWheel={stopLenisEventPropagation}
            onTouchMove={stopLenisEventPropagation}
        >
            <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.1 }}
                onClick={onClose}
                className="fixed top-8 right-4 md:top-6 md:right-6 z-[10000] w-8 h-8 md:w-12 md:h-12 rounded-full bg-white/10 border border-white/10 cursor-pointer text-white flex items-center justify-center hover:bg-white/20 transition-colors"
            >
                <CloseIcon className="md:w-5 md:h-5" />
            </motion.button>

            <div className="min-h-full w-full px-6 md:px-[5%] py-8 md:py-12">
                <div className="relative z-10 w-full max-w-[1400px] mx-auto">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8 }}
                        className="text-left md:text-center relative pt-0 pb-8 md:pt-10 md:pb-8 mb-0 md:mb-6"
                        style={{ position: 'relative' }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                top: '-100px',
                                left: '-30%',
                                right: '-30%',
                                bottom: '-50px',
                                background: `radial-gradient(ellipse 80% 50% at 50% 30%, ${brandColor}30 0%, transparent 70%)`,
                                pointerEvents: 'none',
                            }}
                        />

                        <div
                            style={{
                                position: 'absolute',
                                top: '-20%',
                                right: '5%',
                                width: 350,
                                height: 350,
                                borderRadius: '50%',
                                background: `radial-gradient(circle, ${brandColor}20 0%, transparent 60%)`,
                                pointerEvents: 'none',
                            }}
                        />

                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <motion.span
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="px-4 py-2 md:px-8 md:py-3 mb-4 md:mb-8 inline-block text-[10px] md:text-[12px]"
                                style={{
                                    background: `linear-gradient(135deg, ${brandColor}20 0%, rgba(255,255,255,0.05) 100%)`,
                                    border: `1px solid ${brandColor}50`,
                                    borderRadius: 50,
                                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                    letterSpacing: '0.2em',
                                    color: brandColor,
                                    textTransform: 'uppercase',
                                }}
                            >
                                {translatedCategory}
                            </motion.span>

                            <motion.h1
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
                                style={{
                                    fontSize: 'clamp(32px, 9vw, 88px)',
                                    fontWeight: 800,
                                    letterSpacing: '-0.04em',
                                    background: `linear-gradient(135deg, ${brandColor} 0%, #F2F2F2 50%, ${brandColor} 100%)`,
                                    backgroundSize: '200% 200%',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text',
                                    margin: 0,
                                    animation: prefersReducedMotion ? 'none' : 'titleShine 5s ease-in-out infinite',
                                }}
                                className="mb-6 md:mb-10"
                            >
                                {translatedTitle}
                            </motion.h1>

                            {description && (
                                <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    style={{
                                        fontSize: 18,
                                        lineHeight: 1.8,
                                        color: 'rgba(255,255,255,0.55)',
                                    }}
                                    className="mx-0 md:mx-auto md:text-center block max-w-[650px] md:max-w-[1000px]"
                                >
                                    {translatedDescription}
                                </motion.p>
                            )}
                        </div>

                        <style>{`
                            @keyframes titleShine {
                                0%, 100% { background-position: 0% 50%; }
                                50% { background-position: 100% 50%; }
                            }
                        `}</style>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8 p-5 md:p-[40px] mb-8 md:mb-20 relative overflow-hidden rounded-[20px]"
                        style={{
                            background: 'linear-gradient(135deg, rgba(20,20,25,0.9) 0%, rgba(20,20,25,0.95) 100%)',
                            border: `1px solid ${brandColor}25`,
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                top: -60,
                                right: -60,
                                width: 180,
                                height: 180,
                                background: `radial-gradient(circle, ${brandColor}30 0%, transparent 70%)`,
                                pointerEvents: 'none',
                            }}
                        />
                        <div
                            style={{
                                position: 'absolute',
                                bottom: -40,
                                left: -40,
                                width: 120,
                                height: 120,
                                background: `radial-gradient(circle, ${brandColor}15 0%, transparent 70%)`,
                                pointerEvents: 'none',
                            }}
                        />

                        <MetaItem label={t('caseStudy.client', 'Client')} value={client || translatedTitle} delay={0.6} brandColor={brandColor} />
                        <MetaItem label={t('caseStudy.services', 'Services')} value={translatedRole || 'Design'} delay={0.7} brandColor={brandColor} />
                        <MetaItem label={t('caseStudy.year', 'Year')} value={translatedYear} delay={0.8} brandColor={brandColor} />

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.9 }}
                            whileHover={{ y: -3, transition: { duration: 0.2 } }}
                            style={{ position: 'relative' }}
                        >
                            <span
                                style={{
                                    display: 'block',
                                    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                    fontSize: 10,
                                    letterSpacing: '0.2em',
                                    textTransform: 'uppercase',
                                    color: brandColor,
                                    marginBottom: 10,
                                    opacity: 0.9,
                                }}
                            >
                                {t('caseStudy.toolkit', 'Toolkit')}
                            </span>
                            <div style={{ display: 'flex', gap: 10 }}>
                                {techStack.map((tool) => (
                                    <motion.div
                                        key={tool}
                                        whileHover={{ scale: 1.15, y: -3 }}
                                        style={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: 10,
                                            background: `linear-gradient(135deg, rgba(255,255,255,0.08) 0%, ${brandColor}15 100%)`,
                                            border: `1px solid ${brandColor}30`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <img
                                            src={toolIcons[tool]}
                                            alt={tool}
                                            loading="lazy"
                                            decoding="async"
                                            fetchPriority="low"
                                            style={{ width: 22, height: 22 }}
                                            onError={(e) => {
                                                e.target.style.display = 'none'
                                            }}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                    >
                        {postItems.length > 0 && (
                            <div style={{ marginBottom: storyItems.length > 0 ? 60 : 0 }}>
                                <h4
                                    style={{
                                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                        fontSize: 14,
                                        fontWeight: 600,
                                        letterSpacing: '0.15em',
                                        textTransform: 'uppercase',
                                        color: 'rgba(255,255,255,0.8)',
                                        marginBottom: 24,
                                    }}
                                >
                                    {t('caseStudy.posts', 'Posts')}
                                </h4>
                                <div className="flex flex-wrap justify-center gap-4 md:gap-8">
                                    {postItems.map((item, idx) =>
                                        item.combined ? (
                                            <CombinedTripleCard
                                                key={`${item.type}-${item.src}`}
                                                src={item.src}
                                                avifSrc={item.avifSrc}
                                                alt={`${translatedTitle} Combined Post`}
                                                index={idx}
                                                aspectClass="aspect-[4/5]"
                                                sliceWidth={1080}
                                                sliceHeight={1350}
                                                className="w-full"
                                            />
                                        ) : (
                                            <ImageCard
                                                key={item.src}
                                                src={item.src}
                                                avifSrc={item.avifSrc}
                                                alt={`${translatedTitle} ${item.postNumber}`}
                                                index={idx}
                                                className="w-[calc(50%-8px)] md:w-[calc(50%-16px)] lg:w-[calc(33.333%-22px)]"
                                            />
                                        )
                                    )}
                                </div>
                            </div>
                        )}

                        {storyItems.length > 0 && (
                            <div>
                                <h4
                                    style={{
                                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                        fontSize: 14,
                                        fontWeight: 600,
                                        letterSpacing: '0.15em',
                                        textTransform: 'uppercase',
                                        color: 'rgba(255,255,255,0.8)',
                                        marginBottom: 24,
                                    }}
                                >
                                    {t('caseStudy.stories', 'Stories')}
                                </h4>
                                {singleStoryItems.length > 0 && (
                                    <div className="flex flex-wrap justify-center gap-4 md:gap-7">
                                        {singleStoryItems.map((item, idx) => (
                                            <ImageCard
                                                key={item.src}
                                                src={item.src}
                                                avifSrc={item.avifSrc}
                                                alt={`${translatedTitle} Story ${item.storyNumber}`}
                                                index={postItems.length + idx}
                                                className="w-[calc(50%-8px)] md:w-[calc(25%-21px)]"
                                            />
                                        ))}
                                    </div>
                                )}

                                {combinedStoryItems.length > 0 && (
                                    <div className="mt-4 md:mt-7 flex flex-col gap-4 md:gap-7">
                                        {combinedStoryItems.map((item, idx) => (
                                            <CombinedTripleCard
                                                key={`${item.type}-${item.src}`}
                                                src={item.src}
                                                avifSrc={item.avifSrc}
                                                alt={`${translatedTitle} Combined Story`}
                                                index={postItems.length + singleStoryItems.length + idx}
                                                aspectClass="aspect-[9/16]"
                                                sliceWidth={1080}
                                                sliceHeight={1920}
                                                className="w-full"
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </motion.div>
                </div>

                <Footer id={`project-contact-${id}`} compact className="mt-16 md:mt-24" />
            </div>
        </motion.div>
    )
}

export default function GridView({ project, isOpen, onClose }) {
    if (!isOpen || !project) return null

    return createPortal(
        <AnimatePresence>
            <GridViewContent project={project} onClose={onClose} />
        </AnimatePresence>,
        document.body
    )
}
