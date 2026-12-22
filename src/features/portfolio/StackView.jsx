import { useState, useRef, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import ProjectCard from './ProjectCard'
import { PROJECTS } from '../../data/projects'
import { cn } from '../../utils/cn'
import { useIsMobileViewport, usePrefersReducedMotion } from '../../hooks'

export default function StackView({ onProjectClick, className }) {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()
    const [activeIndex, setActiveIndex] = useState(0)
    const isMobile = useIsMobileViewport()
    const [activatedProjectIds, setActivatedProjectIds] = useState(() => new Set())
    const scrollContainerRef = useRef(null)

    useEffect(() => {
        if (!isMobile || PROJECTS.length === 0) return

        const nearbyIndexes = [
            (activeIndex - 1 + PROJECTS.length) % PROJECTS.length,
            activeIndex,
            (activeIndex + 1) % PROJECTS.length,
        ]

        setActivatedProjectIds((previous) => {
            const next = new Set(previous)
            let changed = false

            nearbyIndexes.forEach((index) => {
                const projectId = PROJECTS[index]?.id
                if (projectId && !next.has(projectId)) {
                    next.add(projectId)
                    changed = true
                }
            })

            return changed ? next : previous
        })
    }, [activeIndex, isMobile])

    useEffect(() => {
        const container = scrollContainerRef.current
        if (!container || !isMobile) return undefined

        let throttleId = null
        const handleScroll = () => {
            if (throttleId) return
            throttleId = setTimeout(() => {
                throttleId = null
                const firstCard = container.firstElementChild
                if (!firstCard) return
                const cardWidth = firstCard.getBoundingClientRect().width
                const gap = parseFloat(getComputedStyle(container).columnGap || '16') || 16
                const stride = cardWidth + gap
                if (stride <= 0) return

                const nextIndex = Math.round(container.scrollLeft / stride)
                setActiveIndex(Math.max(0, Math.min(nextIndex, PROJECTS.length - 1)))
            }, 100)
        }

        container.addEventListener('scroll', handleScroll, { passive: true })
        return () => {
            container.removeEventListener('scroll', handleScroll)
            if (throttleId) clearTimeout(throttleId)
        }
    }, [isMobile])

    const scrollToCard = useCallback((targetIndex) => {
        const container = scrollContainerRef.current
        if (!container) return
        const bounded = ((targetIndex % PROJECTS.length) + PROJECTS.length) % PROJECTS.length
        const firstCard = container.firstElementChild
        if (!firstCard) return
        const cardWidth = firstCard.getBoundingClientRect().width
        const gap = parseFloat(getComputedStyle(container).columnGap || '16') || 16

        setActiveIndex(bounded)
        container.scrollTo({
            left: bounded * (cardWidth + gap),
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
        })
    }, [prefersReducedMotion])

    return (
        <div className={cn('relative w-full', className)}>
            <div
                ref={scrollContainerRef}
                className={cn(
                    'touch-scroll-native flex overflow-x-auto overflow-y-hidden snap-x snap-mandatory scrollbar-hide pb-4',
                    'gap-4 -mx-[5vw] px-[8vw]',
                    'md:flex-col md:overflow-visible md:pb-0 md:gap-40 md:block md:mx-auto md:px-4 lg:px-0 md:max-w-6xl'
                )}
            >
                {PROJECTS.map((project, index) => (
                    <div
                        key={project.id}
                        className={cn(
                            'w-[84vw] max-w-[340px] flex-shrink-0 snap-center flex justify-center items-start',
                            'md:min-w-0 md:w-auto md:max-w-none md:flex-shrink-1 md:snap-align-none md:block md:p-0 md:mb-40'
                        )}
                        style={{ marginBottom: !isMobile && index === PROJECTS.length - 1 ? 0 : undefined }}
                    >
                        <ProjectCard
                            project={project}
                            onClick={onProjectClick}
                            cardIndex={index}
                            isReversed={index % 2 === 1}
                            isMobileViewport={isMobile}
                            loadMedia={!isMobile || activatedProjectIds.has(project.id)}
                            priority={isMobile && index === activeIndex}
                        />
                    </div>
                ))}
            </div>

            {/* Mobile Navigation Controls */}
            <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
                <button
                    type="button"
                    onClick={() => scrollToCard(activeIndex - 1)}
                    aria-label={t('common.previous', 'Önceki')}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-white/80 active:scale-95"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m15 18-6-6 6-6" />
                    </svg>
                </button>

                <div className="flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-zinc-900 border border-white/10">
                    {PROJECTS.map((project, index) => (
                        <button
                            key={project.id}
                            type="button"
                            onClick={() => scrollToCard(index)}
                            aria-label={`${index + 1}`}
                            className="flex h-6 items-center justify-center px-0.5"
                        >
                            <span
                                className={cn(
                                    'h-1.5 rounded-full transition-all duration-300',
                                    activeIndex === index ? 'w-6 bg-white' : 'w-1.5 bg-white/30'
                                )}
                            />
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => scrollToCard(activeIndex + 1)}
                    aria-label={t('common.next', 'Sonraki')}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-white/80 active:scale-95"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m9 18 6-6-6-6" />
                    </svg>
                </button>
            </div>
        </div>
    )
}
