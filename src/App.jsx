import { useEffect, useState, lazy, Suspense } from 'react'
import { LazyMotion, domAnimation } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Hero } from './features/hero'
import StackView from './features/portfolio/StackView'
import PortfolioBentoHub from './features/portfolio/PortfolioBentoHub'
import { SkillsView } from './features/skills'
import { ServicesView } from './features/services'
import { Header, Footer } from './components/layout'
import { AtmosphericBackground } from './components/ui'
import SideNav from './components/ui/SideNav'
import WipeTransition from './components/ui/WipeTransition'
import { getAdaptiveRootMargin, useIsMobileViewport, useNearViewport, usePrefersReducedMotion } from './hooks'
import { lockBodyScroll } from './utils/scrollLock'

const EcommerceShowcase = lazy(() => import('./features/ecommerce/EcommerceShowcase'))
const MotionShowcase = lazy(() => import('./features/motion/MotionShowcase'))
const MotionDesignShowcase = lazy(() => import('./features/motion/MotionDesignShowcase'))
const VideoEditShowcase = lazy(() => import('./features/videos/VideoEditShowcase'))
const InstagramShowcase = lazy(() => import('./features/instagram/InstagramShowcase'))
const VideoVault = lazy(() => import('./features/videos/VideoVault'))
const GridView = lazy(() => import('./features/portfolio/GridView'))

function SectionFallback({ className = 'h-px' }) {
    return <div className={`${className} w-full`} aria-hidden="true" />
}

function DeferredSectionMount({
    children,
    deferOnDesktop = true,
    fallbackClassName = 'h-px',
    isMobileViewport,
}) {
    const shouldDefer = isMobileViewport || deferOnDesktop
    const { ref, isNearViewport } = useNearViewport({
        enabled: shouldDefer,
        initialInView: !shouldDefer,
        once: true,
        rootMargin: getAdaptiveRootMargin('1200px 0px', '800px 0px'),
        threshold: 0.01,
    })

    const shouldRender = !shouldDefer || isNearViewport

    return (
        <div ref={ref} className="w-full">
            {shouldRender ? (
                <Suspense fallback={<SectionFallback className={fallbackClassName} />}>
                    {children}
                </Suspense>
            ) : (
                <SectionFallback className={fallbackClassName} />
            )}
        </div>
    )
}

function App() {
    const { t } = useTranslation()
    const prefersReducedMotion = usePrefersReducedMotion()
    const isMobileViewport = useIsMobileViewport()
    const isDesktop = !isMobileViewport
    const [selectedProject, setSelectedProject] = useState(null)
    const [lenis, setLenis] = useState(null)

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    useEffect(() => {
        if (isMobileViewport || prefersReducedMotion) {
            setLenis(null)
            return undefined
        }

        let isCancelled = false
        let rafId = null
        let lenisInstance = null

        import('@studio-freight/lenis').then(({ default: Lenis }) => {
            if (isCancelled) return

            lenisInstance = new Lenis({
                duration: 1.2,
                easing: (time) => Math.min(1, 1.001 - Math.pow(2, -10 * time)),
                direction: 'vertical',
                gestureDirection: 'vertical',
                smooth: true,
                smoothTouch: false,
                touchMultiplier: 2,
                lerp: 0.1,
                wheelMultiplier: 1,
            })

            lenisInstance.scrollTo(0, { immediate: true })
            setLenis(lenisInstance)

            function raf(time) {
                if (isCancelled) return
                lenisInstance.raf(time)
                rafId = requestAnimationFrame(raf)
            }
            rafId = requestAnimationFrame(raf)
        })

        return () => {
            isCancelled = true
            if (rafId !== null) {
                cancelAnimationFrame(rafId)
            }
            if (lenisInstance) {
                lenisInstance.destroy()
            }
            setLenis(null)
        }
    }, [isMobileViewport, prefersReducedMotion])

    useEffect(() => {
        if (selectedProject) {
            lenis?.stop()
            return lockBodyScroll('portfolio-modal')
        }

        lenis?.start()
        return undefined
    }, [selectedProject, lenis])

    return (
        <LazyMotion features={domAnimation} strict>
            <WipeTransition />

            {!isMobileViewport && <AtmosphericBackground />}
            {isDesktop && <SideNav />}

            <div className="relative min-h-screen w-full overflow-x-hidden">
                <Header />
                <Hero />

                <section id="portfolio" className="container-padding">
                    <PortfolioBentoHub />

                    <div id="portfolio-stack" className="text-center pt-10 md:pt-16 mb-6 md:mb-16">
                        <div className="flex items-center justify-center gap-3 md:gap-6 mb-2 md:mb-3">
                            <div className="w-10 md:w-[60px] h-px bg-gradient-to-r from-transparent to-white/30" />
                            <h3 className="text-2xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
                                {t('portfolio.stackTitle', 'Sosyal Medya & Marka Projeleri')}
                            </h3>
                            <div className="w-10 md:w-[60px] h-px bg-gradient-to-r from-white/30 to-transparent" />
                        </div>
                        <p className="text-[11px] sm:text-xs text-white/40 font-mono tracking-widest uppercase">
                            {t('portfolio.stackSubtitle', 'Markalar için öne çıkan sosyal medya tasarımları.')}
                        </p>
                    </div>
                    <StackView onProjectClick={setSelectedProject} className="md:-mt-6" />
                </section>

                {selectedProject && (
                    <Suspense fallback={<SectionFallback />}>
                        <GridView
                            project={selectedProject}
                            isOpen={!!selectedProject}
                            onClose={() => setSelectedProject(null)}
                        />
                    </Suspense>
                )}

                <DeferredSectionMount
                    isMobileViewport={isMobileViewport}
                    fallbackClassName="min-h-[800px] md:min-h-[1200px]"
                >
                    <MotionDesignShowcase />
                </DeferredSectionMount>

                <DeferredSectionMount
                    isMobileViewport={isMobileViewport}
                    fallbackClassName="min-h-[620px] md:min-h-[760px]"
                >
                    <EcommerceShowcase />
                </DeferredSectionMount>

                <DeferredSectionMount
                    isMobileViewport={isMobileViewport}
                    fallbackClassName="min-h-[520px] md:min-h-[720px]"
                >
                    <MotionShowcase />
                </DeferredSectionMount>

                <DeferredSectionMount
                    isMobileViewport={isMobileViewport}
                    fallbackClassName="min-h-[620px] md:min-h-[800px]"
                >
                    <VideoEditShowcase />
                </DeferredSectionMount>

                <section id="videos" className="container-padding">
                    <DeferredSectionMount
                        deferOnDesktop={false}
                        isMobileViewport={isMobileViewport}
                        fallbackClassName="min-h-[620px]"
                    >
                        <VideoVault />
                    </DeferredSectionMount>
                </section>

                <DeferredSectionMount
                    isMobileViewport={isMobileViewport}
                    fallbackClassName="min-h-[620px]"
                >
                    <InstagramShowcase />
                </DeferredSectionMount>

                {isDesktop && (
                    <div className="container-padding">
                        <div className="luxury-divider" />
                    </div>
                )}

                <section id="skills" className="relative w-full pt-0 pb-10 md:py-32 container-padding">
                    <SkillsView />
                </section>

                {isDesktop && (
                    <div className="container-padding">
                        <div className="luxury-divider" />
                    </div>
                )}

                <section id="services" className="container-padding">
                    <ServicesView />
                </section>

                <section id="contact">
                    <Footer />
                </section>
            </div>
        </LazyMotion>
    )
}

export default App
