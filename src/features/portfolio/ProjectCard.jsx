/**
 * ProjectCard Component - OPTIMIZED
 * Clean self-contained mobile frame + preserved desktop stacked deck (styles in src/index.css)
 */

import { memo, useState, useEffect, useRef } from 'react'
import { useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { getStackImages } from '../../utils/imagePath'
import { cn } from '../../utils/cn'
import ResponsiveImage from '../../components/ui/ResponsiveImage'
import { usePrefersReducedMotion } from '../../hooks'

const BLANK_IMAGE_SRC = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='

const iconMap = {
    illustrator: { value: '/gorseller/iconlar/illustrator.svg' },
    photoshop: { value: '/gorseller/iconlar/photoshop.svg' },
    aftereffects: { value: '/gorseller/iconlar/after-effects.svg' },
    premiere: { value: '/gorseller/iconlar/premiere-pro.svg' },
}

const toolNames = {
    photoshop: 'Photoshop',
    illustrator: 'Illustrator',
    aftereffects: 'After Effects',
    premiere: 'Premiere',
    indesign: 'InDesign',
    figma: 'Figma',
}

const techBrandColors = {
    photoshop: '#31A8FF',
    illustrator: '#FF9A00',
    aftereffects: '#9999FF',
    premiere: '#9999FF',
}

const ProjectCard = memo(function ProjectCard({
    project,
    onClick,
    isReversed,
    cardIndex = 0,
    className,
    disableSlide = false,
    isMobileViewport = false,
    loadMedia = true,
    priority = false,
}) {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()
    const {
        id,
        title,
        category,
        year,
        description,
        techStack = [],
        postCount = 5,
        storyCount = 0,
        stackFormat: originalStackFormat = 'post',
        brandColor = '#9333EA',
    } = project

    const projectKey = `projects.${id}`
    const translatedTitle = t(`${projectKey}.title`, title)
    const translatedCategory = t(`${projectKey}.category`, category)
    const translatedRole = t(`${projectKey}.role`, project.role)
    const translatedDeliverables = t(`${projectKey}.deliverables`, project.deliverables)
    const translatedDescription = t(`${projectKey}.description`, description)
    const translatedYear = t(`${projectKey}.year`, year)

    const stackFormat = id === 'adananapoli' || id === 'hacıhakkıusta' ? 'hybrid' : originalStackFormat
    const stackImages = getStackImages(id, postCount, storyCount, stackFormat)
    const [activeIndex, setActiveIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)

    const cardRef = useRef(null)
    const isInView = useInView(cardRef, { amount: 0.3 })

    const isStoryOnlyFormat = stackFormat === 'story'

    const aspectClass = isStoryOnlyFormat ? 'aspect-[4/5] md:aspect-[9/16]' : 'aspect-[4/5]'
    const widthClass = isStoryOnlyFormat
        ? 'w-full md:w-72 lg:w-80'
        : 'w-full md:w-96 lg:w-[420px]'

    const direction = cardIndex % 2 === 0 ? 1 : -1

    useEffect(() => {
        if (!isInView || !loadMedia || disableSlide || prefersReducedMotion) return undefined
        const intervalTime = isMobileViewport ? 2500 : 4000
        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % stackImages.length)
        }, intervalTime)
        return () => clearInterval(interval)
    }, [disableSlide, isInView, loadMedia, prefersReducedMotion, stackImages.length, isMobileViewport])

    const getImageOrder = (originalIndex) => {
        return (originalIndex - activeIndex + stackImages.length) % stackImages.length
    }

    return (
        <div
            ref={cardRef}
            className={cn(
                'flex flex-col lg:flex-row items-center gap-8 lg:gap-28 w-full',
                isReversed && 'lg:flex-row-reverse',
                className
            )}
        >
            <div
                className="relative cursor-pointer group flex-shrink-0 w-full md:w-auto"
                onClick={() => onClick?.(project)}
                onMouseEnter={() => {
                    if (!isMobileViewport) setIsHovered(true)
                }}
                onMouseLeave={() => {
                    if (!isMobileViewport) setIsHovered(false)
                }}
                style={{
                    transform: isHovered && !isMobileViewport ? 'translateY(-5px)' : 'translateY(0)',
                    transition: 'transform 0.2s ease-out',
                }}
            >
                <div
                    className={cn(
                        'relative md:overflow-visible',
                        aspectClass,
                        widthClass,
                        isMobileViewport && 'overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d]'
                    )}
                >
                    {stackImages.map((imageData, originalIndex) => {
                        const { src, avifSrc, type } = imageData
                        const orderIndex = getImageOrder(originalIndex)
                        const isStory = type === 'story'
                        const cardAspect = isStory ? '9/16' : '4/5'

                        const rotations = isMobileViewport ? [0, 0, 0, 0, 0] : [-4, -2, 0, 2, 4]
                        const baseRotation = (rotations[orderIndex] || 0) * direction
                        const hoverRotation = baseRotation * 1.5

                        const scales = isMobileViewport ? [1, 1, 1, 1, 1] : [1, 0.96, 0.92, 0.88, 0.84]
                        const scale = scales[orderIndex] || 0.9

                        const baseYValues = isMobileViewport ? [0, 0, 0, 0, 0] : [0, 10, 20, 30, 40]
                        const hoverYValues = isMobileViewport ? [0, 0, 0, 0, 0] : [0, -10, -20, -30, -40]
                        const baseY = isMobileViewport ? 0 : (baseYValues[orderIndex] || 50)
                        const hoverY = isMobileViewport ? 0 : (hoverYValues[orderIndex] || -50)

                        const isVisibleMobile = isMobileViewport ? orderIndex < 2 : true

                        return (
                            <div
                                key={src}
                                className={cn('absolute overflow-hidden select-none', !isMobileViewport && 'rounded-lg shadow-xl')}
                                style={{
                                    display: isVisibleMobile ? 'block' : 'none',
                                    aspectRatio: !isMobileViewport && stackFormat === 'hybrid' ? cardAspect : undefined,
                                    inset: !isMobileViewport && stackFormat === 'hybrid' ? 'auto' : 0,
                                    top: !isMobileViewport && stackFormat === 'hybrid' ? 0 : undefined,
                                    left: !isMobileViewport && stackFormat === 'hybrid' ? '50%' : undefined,
                                    height: !isMobileViewport && stackFormat === 'hybrid' ? '100%' : undefined,
                                    transform: !isMobileViewport && stackFormat === 'hybrid'
                                        ? `translateX(-50%) rotate(${isHovered ? hoverRotation : baseRotation}deg) scale(${scale}) translateY(${isHovered ? hoverY : baseY}px)`
                                        : `rotate(${isHovered ? hoverRotation : baseRotation}deg) scale(${scale}) translateY(${isHovered ? hoverY : baseY}px)`,
                                    opacity: 1,
                                    zIndex: 10 - orderIndex,
                                    transformOrigin: 'center bottom',
                                    transition: isHovered
                                        ? 'transform 0.25s cubic-bezier(0.2, 0, 0, 1), opacity 0.25s ease-out'
                                        : 'transform 1.5s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 1.5s ease-out',
                                }}
                            >
                                <ResponsiveImage
                                    src={loadMedia ? src : BLANK_IMAGE_SRC}
                                    avifSrc={loadMedia ? avifSrc : undefined}
                                    alt={`${translatedTitle} - ${originalIndex + 1}`}
                                    className={cn(
                                        'w-full h-full select-none pointer-events-none md:pointer-events-auto',
                                        isStory ? '!object-contain md:!object-cover bg-zinc-900 md:bg-transparent' : 'object-cover'
                                    )}
                                    priority={priority && orderIndex === 0}
                                    draggable={false}
                                    onDragStart={(e) => e.preventDefault()}
                                />
                                {orderIndex > 0 && !isMobileViewport && (
                                    <div
                                        className="absolute inset-0"
                                        style={{
                                            backgroundColor: `rgba(0,0,0,${isHovered ? 0.05 : 0.15})`,
                                            transition: 'background-color 0.25s',
                                        }}
                                    />
                                )}
                            </div>
                        )
                    })}

                    {/* MOBILE CONTENT - Contained inside card bounds */}
                    {isMobileViewport && (
                        <>
                            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none z-10" />

                            <div className="absolute inset-x-0 bottom-0 z-20 p-4">
                                <div className="flex items-end justify-between gap-3">
                                    <div className="flex flex-col gap-1 min-w-0">
                                        <span className="text-[10px] tracking-[0.14em] font-medium text-white/60 uppercase font-mono truncate">
                                            {translatedCategory} — {translatedYear}
                                        </span>
                                        <h3 className="text-xl font-bold text-white leading-tight truncate">
                                            {translatedTitle}
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                            {techStack.map((tech) => {
                                                const iconData = iconMap[tech]
                                                if (!iconData) return null
                                                return (
                                                    <div
                                                        key={tech}
                                                        className="flex items-center gap-1.5 bg-white/10 rounded-full border border-white/10 px-2.5 py-0.5"
                                                    >
                                                        <img
                                                            src={iconData.value}
                                                            alt={tech}
                                                            loading="lazy"
                                                            decoding="async"
                                                            className="w-3 h-3 object-contain opacity-85"
                                                        />
                                                        <span className="text-[9px] font-medium text-white/80">
                                                            {toolNames[tech] || tech}
                                                        </span>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    <div className="flex-shrink-0 relative w-12 h-12 flex items-center justify-center">
                                        <svg className={cn('absolute inset-0 w-12 h-12', !prefersReducedMotion && 'animate-[spin_8s_linear_infinite]')} viewBox="0 0 100 100">
                                            <defs>
                                                <path id={`circlePath-${id}`} d="M 50,50 m -40,0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" fill="none" />
                                            </defs>
                                            <text className="fill-white/60" style={{ fontSize: '9px', letterSpacing: '0.12em', fontWeight: 500 }}>
                                                <textPath href={`#circlePath-${id}`}>
                                                    {t('portfolio.exploreSpin', 'PROJEYİ · İNCELE · PROJEYİ · İNCELE ·')}
                                                </textPath>
                                            </text>
                                        </svg>
                                        <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white/15 border border-white/25 text-white">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M7 17L17 7" />
                                                <path d="M7 7h10v10" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* DESKTOP EXPLORE BUTTON */}
                <div className="mt-24 text-center relative z-20 hidden md:block">
                    <span className={`explore-pill ${!isInView || prefersReducedMotion ? 'explore-pill-paused' : ''}`}>
                        <span className="explore-text">{t('portfolio.explore', 'Click to explore')}</span>
                        <span className="explore-arrow">→</span>
                    </span>
                </div>
            </div>

            {/* DESKTOP CONTENT */}
            <div className={cn('hidden md:block flex-1 max-w-2xl', isReversed ? 'lg:text-right' : 'text-left')}>
                <p
                    style={{
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                        fontSize: 12,
                        fontWeight: 500,
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                        color: 'rgba(255,255,255,0.45)',
                    }}
                    className="mb-3 md:mb-5"
                >
                    {translatedCategory} — {translatedYear}
                </p>

                <h3
                    className="project-title-gradient mb-3 md:mb-6"
                    style={{
                        fontSize: 'clamp(42px, 6vw, 72px)',
                        fontWeight: 700,
                        letterSpacing: '-0.02em',
                        color: isHovered ? brandColor : '#F2F2F2',
                        transition: 'color 0.4s ease',
                    }}
                >
                    {translatedTitle}
                </h3>

                <div
                    className="divider-line hidden md:block"
                    style={{
                        width: '100%',
                        maxWidth: 140,
                        height: 2,
                        background: isHovered
                            ? `linear-gradient(90deg, ${brandColor}, transparent)`
                            : 'linear-gradient(90deg, rgba(255,255,255,0.4), transparent)',
                        marginBottom: 24,
                        marginLeft: isReversed ? 'auto' : 0,
                        marginRight: isReversed ? 0 : 'auto',
                        boxShadow: isHovered ? `0 0 20px ${brandColor}50` : 'none',
                        transition: 'background 0.4s ease, box-shadow 0.4s ease',
                    }}
                />

                <div className={cn('hidden md:flex gap-8 mb-8', isReversed && 'lg:justify-end')} style={{ flexWrap: 'wrap' }}>
                    <div>
                        <span
                            style={{
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                fontSize: 10,
                                fontWeight: 500,
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.35)',
                                display: 'block',
                                marginBottom: 6,
                            }}
                        >
                            {t('caseStudy.role', 'Role')}
                        </span>
                        <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)' }}>
                            {translatedRole || 'Visual Design'}
                        </span>
                    </div>
                    <div style={{ width: 1, background: 'rgba(255,255,255,0.1)', alignSelf: 'stretch' }} />
                    <div>
                        <span
                            style={{
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                fontSize: 10,
                                fontWeight: 500,
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.35)',
                                display: 'block',
                                marginBottom: 6,
                            }}
                        >
                            {t('caseStudy.deliverables', 'Deliverables')}
                        </span>
                        <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)' }}>
                            {translatedDeliverables || 'Visual Content'}
                        </span>
                    </div>
                </div>

                <p
                    className="hidden md:block"
                    style={{
                        color: 'rgba(255,255,255,0.5)',
                        fontSize: 16,
                        lineHeight: 1.8,
                        marginBottom: 28,
                    }}
                >
                    {translatedDescription}
                </p>

                <div className={cn('flex items-center gap-3 flex-wrap mt-4 md:mt-0', isReversed && 'lg:justify-end')}>
                    {techStack.map((tech) => {
                        const iconData = iconMap[tech]
                        if (!iconData) return null
                        const techBrandColor = techBrandColors[tech] || '#fff'

                        return (
                            <div
                                key={tech}
                                className="tech-pill"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    padding: '10px 20px',
                                    borderRadius: 50,
                                    background: 'rgba(20,20,25,0.9)',
                                    border: '1px solid rgba(255,255,255,0.12)',
                                    transition: 'all 0.3s ease',
                                    cursor: 'default',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = techBrandColor
                                    e.currentTarget.style.boxShadow = `0 0 20px ${techBrandColor}30`
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                                    e.currentTarget.style.boxShadow = 'none'
                                }}
                            >
                                <img
                                    src={iconData.value}
                                    alt={tech}
                                    loading="lazy"
                                    decoding="async"
                                    style={{ width: 18, height: 18, objectFit: 'contain' }}
                                />
                                <span
                                    style={{
                                        fontSize: 12,
                                        fontWeight: 500,
                                        color: 'rgba(255,255,255,0.6)',
                                        letterSpacing: '0.02em',
                                    }}
                                >
                                    {toolNames[tech]}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
})

export default ProjectCard
