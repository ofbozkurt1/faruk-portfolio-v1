import { useTranslation } from 'react-i18next'
import { FaBehance, FaLinkedinIn, FaInstagram, FaWhatsapp } from 'react-icons/fa'

export default function Footer({ id = 'contact', className = '', compact = false }) {
    const { t } = useTranslation()
    const spacingClass = compact ? 'pt-12 pb-2 md:pt-16 md:pb-3' : 'py-12 md:py-20'

    const socialLinks = [
        { icon: FaInstagram, href: 'https://www.instagram.com/of.bozkurt/', label: 'Instagram' },
        { icon: FaLinkedinIn, href: 'https://www.linkedin.com/in/ömer-faruk-bozkurt-45299530b', label: 'LinkedIn' },
        { icon: FaBehance, href: 'https://www.behance.net/ofbozkurt', label: 'Behance' },
        { icon: FaWhatsapp, href: 'https://wa.me/905076267821', label: 'WhatsApp' },
    ]

    return (
        <footer id={id} className={`relative w-full ${spacingClass} overflow-hidden flex flex-col items-center justify-center text-center ${className}`}>
            <div className="relative z-10 w-full max-w-full px-6 flex flex-col items-center">
                <h2 className="text-3xl md:text-6xl lg:text-7xl font-bold text-[#F2F2F2] mb-3 tracking-tight leading-tight text-center mx-auto whitespace-normal md:whitespace-nowrap">
                    {t('contact.title', 'HAYDİ BİRLİKTE TASARLAYALIM')}
                </h2>

                <p className="text-white/40 text-lg md:text-xl font-medium mb-8 text-center mx-auto">
                    {t('contact.subtitle', 'Aklında bir proje mi var?')}
                </p>

                <a
                    href="mailto:work@ofbozkurt.com"
                    className="footer-email-btn mb-8 mx-auto"
                >
                    <div className="btn-wrapper">
                        <div className="btn-text !lowercase tracking-wide" style={{ textTransform: 'lowercase', fontSize: 'clamp(11px, 4vw, 16px)', fontWeight: 500 }}>
                            {t('contact.email', 'work@ofbozkurt.com')}
                        </div>
                        <span className="btn-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="20" height="16" x="2" y="4" rx="2" />
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                        </span>
                    </div>
                </a>

                <div className="flex items-center gap-6 mb-12">
                    {socialLinks.map((social) => (
                        <a
                            key={social.label}
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-all duration-300 text-white/50 hover:text-white group"
                            aria-label={social.label}
                        >
                            <social.icon size={20} className="transition-transform duration-300 group-hover:scale-110" />
                        </a>
                    ))}
                </div>

                <p className="text-white/20 text-xs md:text-sm font-medium tracking-wide">
                    {t('contact.copyright', '© 2026 Ömer Faruk Bozkurt. Tüm hakları saklıdır.')}
                </p>
            </div>
        </footer>
    )
}
