/**
 * Header Component - OPTIMIZED
 * Responsive 3-zone desktop layout (zero overlap across 768px-4K)
 * i18n support with cinematic wipe transition
 */

import { useState, useEffect, useMemo } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { useLanguageTransitionStore } from '../../stores/languageTransitionStore'
import { lockBodyScroll } from '../../utils/scrollLock'
import { useActiveSection, usePrefersReducedMotion } from '../../hooks'

const getNavLinks = (t) => [
    { label: t('nav.about', 'About'), href: '#about' },
    { label: t('nav.work', 'Portfolio'), href: '#portfolio' },
    { label: t('nav.skills', 'Skills'), href: '#skills' },
    { label: t('nav.services', 'Services'), href: '#services' },
    { label: t('nav.contact', 'Contact'), href: '#contact' },
]

export default function Header() {
    const { t, i18n } = useTranslation()
    const { startTransition } = useLanguageTransitionStore()
    const prefersReducedMotion = usePrefersReducedMotion()
    const activeSection = useActiveSection()
    const [scrolled, setScrolled] = useState(false)
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    const navLinks = useMemo(() => getNavLinks(t), [t])

    useEffect(() => {
        if (!isMenuOpen) return undefined
        return lockBodyScroll('mobile-menu')
    }, [isMenuOpen])

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50)
        handleScroll()
        window.addEventListener('scroll', handleScroll, { passive: true })

        return () => {
            window.removeEventListener('scroll', handleScroll)
        }
    }, [])

    const handleClick = (e, href) => {
        e.preventDefault()
        setIsMenuOpen(false)
        const section = document.querySelector(href)
        if (section) {
            const top = section.offsetTop - 80
            window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
        }
    }

    const LanguageToggle = ({ isMobile = false }) => {
        const handleMobileLanguageChange = (lang) => {
            if (i18n.language !== lang) {
                setIsMenuOpen(false)
                setTimeout(() => {
                    startTransition(lang)
                }, 100)
            }
        }

        if (isMobile) {
            return (
                <div className="flex items-center bg-black/40 border border-white/20 rounded-full p-1">
                    <button
                        type="button"
                        onClick={() => handleMobileLanguageChange('tr')}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${i18n.language === 'tr'
                            ? 'bg-[#F2F2F2] text-black shadow-lg'
                            : 'text-[#F2F2F2]/60 hover:text-[#F2F2F2]'
                            }`}
                    >
                        TR
                    </button>
                    <button
                        type="button"
                        onClick={() => handleMobileLanguageChange('en')}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${i18n.language === 'en'
                            ? 'bg-[#F2F2F2] text-black shadow-lg'
                            : 'text-[#F2F2F2]/60 hover:text-[#F2F2F2]'
                            }`}
                    >
                        EN
                    </button>
                </div>
            )
        }

        return (
            <div className="lang-switch">
                <button
                    type="button"
                    className={`lang-btn ${i18n.language === 'tr' ? 'active' : ''}`}
                    onClick={() => i18n.language !== 'tr' && startTransition('tr')}
                >
                    TR
                </button>
                <span style={{ color: '#444', fontSize: 12 }}>|</span>
                <button
                    type="button"
                    className={`lang-btn ${i18n.language === 'en' ? 'active' : ''}`}
                    onClick={() => i18n.language !== 'en' && startTransition('en')}
                >
                    EN
                </button>
            </div>
        )
    }

    return (
        <>
            <m.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="fixed top-0 left-0 right-0 z-[1000] px-[5vw] py-4 flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center"
            >
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(90deg, rgba(5,5,5,0.95) 0%, rgba(25,8,12,0.95) 50%, rgba(5,5,5,0.95) 100%)',
                        opacity: scrolled ? 1 : 0,
                        transition: 'opacity 0.5s ease',
                        zIndex: -1,
                    }}
                />

                {/* Left: OFB Logo */}
                <a
                    href="#about"
                    onClick={(e) => handleClick(e, '#about')}
                    className="text-xl font-bold tracking-[0.1em] text-[#F2F2F2] no-underline relative z-50 shrink-0 lg:justify-self-start"
                >
                    OFB
                </a>

                {/* Desktop: Centered Navigation inside flex flow (zero overlap across widths) */}
                <nav className="hidden md:flex items-center justify-center gap-4 lg:gap-6 xl:gap-10 min-w-0 lg:justify-self-center">
                    {navLinks.map((link) => {
                        const isActive = activeSection === link.href.replace('#', '')

                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(e) => handleClick(e, link.href)}
                                className="relative whitespace-nowrap py-2 text-[11px] lg:text-[13px] font-medium uppercase tracking-[0.06em] lg:tracking-[0.08em] transition-colors duration-300"
                                style={{ color: isActive ? '#F2F2F2' : '#666' }}
                            >
                                {link.label}
                                <span
                                    style={{
                                        position: 'absolute',
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        height: 2,
                                        background: '#F2F2F2',
                                        borderRadius: 1,
                                        boxShadow: '0 0 8px rgba(255,255,255,0.6), 0 0 12px rgba(255,255,255,0.3)',
                                        transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                                        opacity: isActive ? 1 : 0,
                                        transition: 'transform 0.3s, opacity 0.3s',
                                    }}
                                />
                            </a>
                        )
                    })}
                </nav>

                {/* Desktop: Right side */}
                <div className="hidden md:flex items-center gap-3 lg:gap-5 shrink-0 lg:justify-self-end">
                    <LanguageToggle />
                    <a href="https://wa.me/905076267821" target="_blank" rel="noopener noreferrer" className="lets-talk-btn">
                        {t('nav.letsTalk', "Let's Talk")}
                    </a>
                </div>

                {/* Mobile: Hamburger Menu Button */}
                <button
                    type="button"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label={isMenuOpen ? t('common.closeMenu') : t('common.openMenu')}
                    className="md:hidden relative z-50 min-w-[44px] min-h-[44px] flex items-center justify-end p-2 text-[#F2F2F2]"
                >
                    <div className="flex flex-col gap-[6px] items-end">
                        <m.span
                            animate={{ rotate: isMenuOpen ? 45 : 0, y: isMenuOpen ? 8 : 0 }}
                            className="w-6 h-[2px] bg-white block"
                        />
                        <m.span
                            animate={{ opacity: isMenuOpen ? 0 : 1 }}
                            className="w-4 h-[2px] bg-white block"
                        />
                        <m.span
                            animate={{ rotate: isMenuOpen ? -45 : 0, y: isMenuOpen ? -8 : 0 }}
                            className="w-6 h-[2px] bg-white block"
                        />
                    </div>
                </button>
            </m.header>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMenuOpen && (
                    <m.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.25 }}
                        className="fixed inset-0 z-[900] bg-[#050505]/98 flex flex-col items-center justify-center py-10 md:hidden overflow-hidden"
                    >
                        <div className="mb-8 flex-shrink-0">
                            <LanguageToggle isMobile />
                        </div>

                        <nav className="flex flex-col items-center justify-center gap-7 w-full px-4 flex-shrink-0">
                            {navLinks.map((link, i) => {
                                const isActive = activeSection === link.href.replace('#', '')
                                return (
                                    <m.a
                                        key={link.href}
                                        href={link.href}
                                        onClick={(e) => handleClick(e, link.href)}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.05 + i * 0.04 }}
                                        className={`relative text-center w-full max-w-[300px] text-2xl sm:text-3xl font-bold tracking-widest uppercase ${isActive ? 'text-white' : 'text-zinc-500'}`}
                                        style={{ wordBreak: 'break-word' }}
                                    >
                                        <span className="relative inline-block pb-1">
                                            {link.label}
                                            <span
                                                className="absolute bottom-0 left-0 right-0 h-[2px] bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-300 origin-center"
                                                style={{
                                                    transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                                                    opacity: isActive ? 1 : 0,
                                                }}
                                            />
                                        </span>
                                    </m.a>
                                )
                            })}
                        </nav>

                        <m.a
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                            href="https://wa.me/905076267821"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lets-talk-btn mt-10 !px-8 !py-3 !text-sm flex-shrink-0"
                        >
                            {t('nav.letsTalk', "Let's Talk")}
                        </m.a>
                    </m.div>
                )}
            </AnimatePresence>
        </>
    )
}
