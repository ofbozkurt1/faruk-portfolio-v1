/**
 * SkillsView Component - OPTIMIZED
 * Bento Grid Layout with 3D Tilt Cards (styles in src/index.css)
 */

import { useState, memo, useRef } from 'react'
import { m } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import TiltCard from '../../components/ui/TiltCard'
import { cn } from '../../utils/cn'
import { useIsMobileViewport } from '../../hooks'

const skills = [
    {
        id: 'photoshop',
        name: 'Photoshop',
        icon: '/gorseller/iconlar/photoshop.svg',
        levelKey: 'expert',
        yearsCount: '8+',
        color: '#005AFF',
        glowColor: 'rgba(0, 90, 255, 0.35)',
        gridArea: 'ps',
        size: 'large',
    },
    {
        id: 'aftereffects',
        name: 'After Effects',
        icon: '/gorseller/iconlar/after-effects.svg',
        levelKey: 'expert',
        yearsCount: '7+',
        color: '#1200FF',
        glowColor: 'rgba(18, 0, 255, 0.35)',
        gridArea: 'ae',
        size: 'tall',
    },
    {
        id: 'illustrator',
        name: 'Illustrator',
        icon: '/gorseller/iconlar/illustrator.svg',
        levelKey: 'advanced',
        yearsCount: '5+',
        color: '#FF6B00',
        glowColor: 'rgba(255, 107, 0, 0.35)',
        gridArea: 'ai',
        size: 'medium',
    },
    {
        id: 'premiere',
        name: 'Premiere Pro',
        icon: '/gorseller/iconlar/premiere-pro.svg',
        levelKey: 'pro',
        yearsCount: '5+',
        color: '#FF0080',
        glowColor: 'rgba(255, 0, 128, 0.35)',
        gridArea: 'pr',
        size: 'medium',
    },
]

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
}

const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
}

const MicroTools = {
    photoshop: ({ color, isHovered }) => (
        <svg viewBox="0 0 40 40" fill="none" strokeWidth="1.5">
            <rect x="8" y="22" width="24" height="6" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.2)'} style={{ transition: 'stroke 0.3s' }} />
            <rect x="10" y="14" width="20" height="6" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.15)'} style={{ transition: 'stroke 0.3s' }} />
            <rect x="12" y="6" width="16" height="6" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.1)'} style={{ transition: 'stroke 0.3s' }} />
        </svg>
    ),
    aftereffects: ({ color, isHovered }) => (
        <svg viewBox="0 0 40 40" fill="none" strokeWidth="1.5">
            <line x1="4" y1="20" x2="36" y2="20" stroke={isHovered ? color : 'rgba(255,255,255,0.15)'} style={{ transition: 'stroke 0.3s' }} />
            <rect x="6" y="14" width="8" height="8" rx="1" transform="rotate(45 10 18)" stroke={isHovered ? color : 'rgba(255,255,255,0.25)'} fill={isHovered ? `${color}30` : 'transparent'} style={{ transition: 'stroke 0.3s, fill 0.3s' }} />
            <rect x="16" y="14" width="8" height="8" rx="1" transform="rotate(45 20 18)" stroke={isHovered ? color : 'rgba(255,255,255,0.2)'} style={{ transition: 'stroke 0.3s' }} />
            <rect x="26" y="14" width="8" height="8" rx="1" transform="rotate(45 30 18)" stroke={isHovered ? color : 'rgba(255,255,255,0.25)'} fill={isHovered ? `${color}30` : 'transparent'} style={{ transition: 'stroke 0.3s, fill 0.3s' }} />
        </svg>
    ),
    illustrator: ({ color, isHovered }) => (
        <svg viewBox="0 0 40 40" fill="none" strokeWidth="1.5">
            <path d="M6 30 Q20 6, 34 30" stroke={isHovered ? color : 'rgba(255,255,255,0.2)'} strokeLinecap="round" style={{ transition: 'stroke 0.3s' }} />
            <circle cx="6" cy="30" r="3" stroke={isHovered ? color : 'rgba(255,255,255,0.3)'} fill={isHovered ? color : 'transparent'} style={{ transition: 'stroke 0.3s, fill 0.3s' }} />
            <circle cx="34" cy="30" r="3" stroke={isHovered ? color : 'rgba(255,255,255,0.3)'} fill={isHovered ? color : 'transparent'} style={{ transition: 'stroke 0.3s, fill 0.3s' }} />
            <line x1="6" y1="30" x2="14" y2="14" stroke={isHovered ? color : 'rgba(255,255,255,0.15)'} strokeDasharray="2 2" style={{ transition: 'stroke 0.3s' }} />
            <circle cx="14" cy="14" r="2" stroke={isHovered ? color : 'rgba(255,255,255,0.2)'} style={{ transition: 'stroke 0.3s' }} />
        </svg>
    ),
    premiere: ({ color, isHovered }) => (
        <svg viewBox="0 0 40 40" fill="none" strokeWidth="1.5">
            <rect x="4" y="10" width="14" height="5" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.2)'} fill={isHovered ? `${color}20` : 'transparent'} style={{ transition: 'stroke 0.3s, fill 0.3s' }} />
            <rect x="22" y="10" width="14" height="5" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.15)'} style={{ transition: 'stroke 0.3s' }} />
            <rect x="4" y="18" width="20" height="5" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.15)'} style={{ transition: 'stroke 0.3s' }} />
            <rect x="10" y="26" width="26" height="5" rx="1" stroke={isHovered ? color : 'rgba(255,255,255,0.2)'} fill={isHovered ? `${color}20` : 'transparent'} style={{ transition: 'stroke 0.3s, fill 0.3s' }} />
            <line x1="20" y1="6" x2="20" y2="34" stroke={isHovered ? color : 'rgba(255,255,255,0.3)'} strokeWidth="2" style={{ transition: 'stroke 0.3s' }} />
            <polygon points="20,4 17,8 23,8" fill={isHovered ? color : 'rgba(255,255,255,0.3)'} style={{ transition: 'fill 0.3s' }} />
        </svg>
    ),
}

const SkillBentoCard = memo(function SkillBentoCard({ isMobileViewport, skill }) {
    const { t } = useTranslation()
    const isLarge = skill.size === 'large'
    const isTall = skill.size === 'tall'
    const [isHovered, setIsHovered] = useState(false)
    const hoverTimeoutRef = useRef(null)
    const MicroTool = MicroTools[skill.id]

    const handleMouseEnter = () => {
        hoverTimeoutRef.current = setTimeout(() => {
            setIsHovered(true)
        }, 1000)
    }

    const handleMouseLeave = () => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current)
            hoverTimeoutRef.current = null
        }
        setIsHovered(false)
    }

    return (
        <m.div
            variants={cardVariants}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`h-full area-${skill.gridArea}`}
        >
            <TiltCard
                glowColor={skill.glowColor}
                borderColor={skill.color}
                intensity={isLarge ? 8 : 12}
                isMobile={isMobileViewport}
                className="h-full"
            >
                <div
                    className={cn(
                        'relative h-full flex flex-col justify-between overflow-hidden',
                        'p-3.5 md:p-6',
                        'h-[155px] md:h-full',
                        isLarge ? 'md:min-h-[280px]' : isTall ? 'md:min-h-[320px]' : 'md:min-h-[200px]'
                    )}
                >
                    <div
                        className="absolute pointer-events-none z-0"
                        style={{
                            right: isLarge ? -40 : -30,
                            bottom: isLarge ? -40 : -30,
                            width: isLarge ? 240 : 180,
                            height: isLarge ? 240 : 180,
                            opacity: 0.03,
                            transform: 'rotate(-12deg)',
                            filter: 'blur(1px)',
                        }}
                    >
                        <img src={skill.icon} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
                    </div>

                    <div className="relative z-10 flex justify-between items-start">
                        <div
                            className={cn('rounded-lg md:rounded-xl overflow-hidden', 'w-8 h-8 md:w-12 md:h-12 lg:w-[64px] lg:h-[64px]')}
                            style={{ transform: 'translateZ(30px)' }}
                        >
                            <img src={skill.icon} alt={skill.name} loading="lazy" decoding="async" className="w-full h-full object-contain" />
                        </div>

                        <div className="flex items-center gap-3" style={{ transform: 'translateZ(25px)' }}>
                            {MicroTool && (
                                <div className={cn('hidden xs:block', isLarge ? 'w-8 h-8 md:w-10 md:h-10' : 'w-6 h-6 md:w-8 md:h-8')}>
                                    <MicroTool color={skill.color} isHovered={isHovered} />
                                </div>
                            )}

                            <span
                                className="text-[9px] md:text-[11px]"
                                style={{
                                    fontWeight: 500,
                                    letterSpacing: '0.03em',
                                    color: 'rgba(255,255,255,0.4)',
                                    padding: '3px 6px',
                                    borderRadius: 20,
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {skill.yearsCount} {t('skills.yearUnit')}
                            </span>
                        </div>
                    </div>

                    <div
                        className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between mt-auto gap-0.5 md:gap-0"
                        style={{ transform: 'translateZ(25px)' }}
                    >
                        <h3 className={cn('font-bold tracking-tight text-[#F2F2F2] m-0', 'text-sm md:text-lg', isLarge ? 'md:text-[26px]' : 'md:text-[22px]')}>
                            {skill.name}
                        </h3>

                        <span
                            className="font-mono font-semibold tracking-wider uppercase text-[8px] md:text-[10px]"
                            style={{ color: skill.color, letterSpacing: '0.08em' }}
                        >
                            {t(`skills.levels.${skill.levelKey}`)}
                        </span>
                    </div>
                </div>
            </TiltCard>
        </m.div>
    )
})

export default function SkillsView({ className }) {
    const { t } = useTranslation()
    const isMobileViewport = useIsMobileViewport()

    return (
        <m.div
            className={cn('w-full', className)}
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
        >
            <m.div variants={cardVariants} className="text-center mb-6 md:mb-16">
                <div className="flex items-center justify-center gap-4 md:gap-6">
                    <div className="w-10 md:w-[50px] h-px bg-gradient-to-r from-transparent to-white/30" />
                    <h2 className="text-3xl md:text-6xl font-bold tracking-tight text-[#F2F2F2]">
                        {t('skills.title', 'Skills')}
                    </h2>
                    <div className="w-10 md:w-[50px] h-px bg-gradient-to-r from-white/30 to-transparent" />
                </div>
            </m.div>

            <div className="bento-grid w-full max-w-md md:max-w-6xl mx-auto px-1 sm:px-6 md:px-20 lg:px-0">
                {skills.map((skill) => (
                    <SkillBentoCard key={skill.id} isMobileViewport={isMobileViewport} skill={skill} />
                ))}
            </div>
        </m.div>
    )
}
