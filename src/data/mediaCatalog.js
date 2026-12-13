import { getImageAsset, getVideoAsset } from '../config/media'

const range = (count, fn) => Array.from({ length: count }, (_, idx) => fn(idx + 1))

export const PROJECT_MEDIA = {
    novastra: {
        posts: range(12, (n) => `projects/novastra/pst${n}`),
        stories: range(8, (n) => `projects/novastra/str${n}`),
        tripleStory: 'projects/novastra/3str',
        storyOrder: [
            1,
            2,
            3,
            { type: 'triple-seamless', combined: true, basePath: 'projects/novastra/3str' },
            4,
            5,
            6,
            7,
            8,
        ],
    },
    googleyorumlar: {
        posts: range(10, (n) => `projects/googleyorumlar/pst${n}`),
        stories: range(4, (n) => `projects/googleyorumlar/str${n}`),
    },
    adananapoli: {
        posts: range(2, (n) => `projects/adananapoli/pst${n}`),
        stories: range(5, (n) => `projects/adananapoli/str${n}`),
        triplePost: 'projects/adananapoli/3pst1',
        postOrder: [
            { type: 'triple-post', combined: true, basePath: 'projects/adananapoli/3pst1' },
            1,
            2,
        ],
    },
    vivacar: {
        posts: range(3, (n) => `projects/vivacar/pst${n}`),
        stories: [],
    },
    hacıhakkıusta: {
        posts: range(5, (n) => `projects/hacihakkiusta/pst${n}`),
        stories: range(3, (n) => `projects/hacihakkiusta/str${n}`),
    },
    'luna-mobilya': {
        posts: range(9, (n) => `projects/luna-mobilya/pst${n}`),
        stories: [],
    },
}

export const ECOMMERCE_BRANDS = {
    lynxaskin: {
        label: 'Lynxa Skin',
        posts: range(3, (n) => `ecommerce/lynxaskin/pst${n}`),
    },
    aurakulaklik: {
        label: 'Aura Kulaklık',
        posts: range(6, (n) => `ecommerce/aurakulaklik/pst${n}`),
    },
    velorsaat: {
        label: 'Velor Saat',
        posts: range(4, (n) => `ecommerce/velorsaat/pst${n}`),
    },
    roxhair: {
        label: 'Rox Hair',
        posts: range(4, (n) => `ecommerce/roxhair/pst${n}`),
    },
    veltortras: {
        label: 'Veltor Traş',
        posts: range(6, (n) => `ecommerce/veltortras/pst${n}`),
    },
    zayacanta: {
        label: 'Zaya Çanta',
        posts: range(2, (n) => `ecommerce/zayacanta/pst${n}`),
    },
}

export const ECOMMERCE_HERO_ORDER = [
    { brand: 'roxhair', basePath: ECOMMERCE_BRANDS.roxhair.posts[3] },
    { brand: 'zayacanta', basePath: ECOMMERCE_BRANDS.zayacanta.posts[1] },
    { brand: 'veltortras', basePath: ECOMMERCE_BRANDS.veltortras.posts[0] },
    { brand: 'lynxaskin', basePath: ECOMMERCE_BRANDS.lynxaskin.posts[2] },
    { brand: 'aurakulaklik', basePath: ECOMMERCE_BRANDS.aurakulaklik.posts[5] },
    { brand: 'roxhair', basePath: ECOMMERCE_BRANDS.roxhair.posts[1] },
    { brand: 'lynxaskin', basePath: ECOMMERCE_BRANDS.lynxaskin.posts[1] },
    { brand: 'velorsaat', basePath: ECOMMERCE_BRANDS.velorsaat.posts[0] },
    { brand: 'aurakulaklik', basePath: ECOMMERCE_BRANDS.aurakulaklik.posts[1] },
    { brand: 'veltortras', basePath: ECOMMERCE_BRANDS.veltortras.posts[1] },
    { brand: 'velorsaat', basePath: ECOMMERCE_BRANDS.velorsaat.posts[3] },
    { brand: 'veltortras', basePath: ECOMMERCE_BRANDS.veltortras.posts[5] },
    { brand: 'zayacanta', basePath: ECOMMERCE_BRANDS.zayacanta.posts[0] },
]

export const ECOMMERCE_EXPANDED_ORDER = [
    { brand: 'roxhair', basePaths: ECOMMERCE_BRANDS.roxhair.posts },
    { brand: 'zayacanta', basePaths: [ECOMMERCE_BRANDS.zayacanta.posts[1], ECOMMERCE_BRANDS.zayacanta.posts[0]] },
    { brand: 'veltortras', basePaths: ECOMMERCE_BRANDS.veltortras.posts },
    { brand: 'lynxaskin', basePaths: ECOMMERCE_BRANDS.lynxaskin.posts },
    { brand: 'aurakulaklik', basePaths: ECOMMERCE_BRANDS.aurakulaklik.posts },
    { brand: 'velorsaat', basePaths: ECOMMERCE_BRANDS.velorsaat.posts },
]

export const INSTAGRAM_POSTS = range(6, (n) => {
    const asset = getImageAsset(`instagram/pst${n}`, 'sm')
    return {
        id: `ig-pst-${n}`,
        src: asset.webp,
        avifSrc: asset.avif,
    }
})

export const MOTION_DESIGN_VIDEOS = [
    {
        id: 1,
        title: 'Moonla',
        sub: 'SaaS Tanıtım',
        tag: 'Animasyon',
        featured: true,
        ...getVideoAsset('videos/motion-design/moonla'),
    },
    {
        id: 2,
        title: 'Maprix — Rank Tracker',
        sub: 'Ürün Tanıtımı',
        tag: 'UI Motion',
        featured: false,
        ...getVideoAsset('videos/motion-design/maprix-rank-tracker'),
    },
    {
        id: 3,
        title: 'Kinetik Tipografi',
        sub: 'Brand Film',
        tag: '2D Animasyon',
        featured: false,
        ...getVideoAsset('videos/motion-design/kinetic-typo'),
    },
    {
        id: 4,
        title: 'Dinamik Arayüz',
        sub: 'UI / UX Motion',
        tag: 'Ürün Görsel',
        featured: false,
        ...getVideoAsset('videos/motion-design/dynamic-ui'),
    },
    {
        id: 5,
        title: 'Maprix — Yorum Stüdyosu',
        sub: 'Özellik Tanıtımı',
        tag: 'UI Motion',
        featured: false,
        ...getVideoAsset('videos/motion-design/maprix-review-studio'),
    },
    {
        id: 6,
        title: 'Geçiş & Efektler',
        sub: 'Kompozisyon',
        tag: 'Motion Fx',
        featured: false,
        ...getVideoAsset('videos/motion-design/transitions-fx'),
    },
    {
        id: 7,
        title: 'Logo & Marka',
        sub: 'Intro Animasyonu',
        tag: 'Brand Motion',
        featured: false,
        ...getVideoAsset('videos/motion-design/logo-brand'),
    },
    {
        id: 8,
        title: 'Maprix — Profil Analizi',
        sub: 'Veri Görselleştirme',
        tag: 'Data Motion',
        featured: false,
        ...getVideoAsset('videos/motion-design/maprix-profile'),
    },
]

export const MOTION_POSTER_VIDEOS = [
    {
        title: 'Yener Çevik — Konser Afişi',
        ...getVideoAsset('videos/motion-posters/yener-cevik'),
    },
    {
        title: 'DJ Aykut — Event Visual',
        ...getVideoAsset('videos/motion-posters/aykut'),
    },
    {
        title: 'Fever Party — Hareketli Afiş',
        ...getVideoAsset('videos/motion-posters/fever-party'),
    },
    {
        title: 'Pearl White Party — Motion Afiş',
        ...getVideoAsset('videos/motion-posters/pearl-white-party'),
    },
]

export const VIDEO_EDIT_VIDEOS = [
    {
        id: 1,
        title: 'Kurgu & Ritim',
        sub: 'Video Edit 01',
        tag: 'Dinamik Kesim',
        ...getVideoAsset('videos/video-edits/edit-01'),
    },
    {
        id: 2,
        title: 'Renk & Duygu',
        sub: 'Video Edit 02',
        tag: 'Color Grading',
        ...getVideoAsset('videos/video-edits/edit-02'),
    },
    {
        id: 3,
        title: 'Reels & İçerik',
        sub: 'Video Edit 03',
        tag: 'Sosyal Medya',
        ...getVideoAsset('videos/video-edits/edit-03'),
    },
    {
        id: 4,
        title: 'Tanıtım & Hikaye',
        sub: 'Video Edit 04',
        tag: 'Ticari Kurgu',
        ...getVideoAsset('videos/video-edits/edit-04'),
    },
]

export const VIDEO_VAULT_VIDEOS = [
    { id: 1, titleKey: 'videoShowcase.videos.export01', ...getVideoAsset('videos/vault/export-01') },
    { id: 2, titleKey: 'videoShowcase.videos.export11', ...getVideoAsset('videos/vault/export-11') },
    { id: 3, titleKey: 'videoShowcase.videos.export15', ...getVideoAsset('videos/vault/export-15') },
    { id: 4, titleKey: 'videoShowcase.videos.export10', ...getVideoAsset('videos/vault/export-10') },
    { id: 5, titleKey: 'videoShowcase.videos.export09', ...getVideoAsset('videos/vault/export-09') },
    { id: 6, titleKey: 'videoShowcase.videos.export03', ...getVideoAsset('videos/vault/export-03') },
    { id: 7, titleKey: 'videoShowcase.videos.export18', ...getVideoAsset('videos/vault/export-18') },
    { id: 8, titleKey: 'videoShowcase.videos.export06', ...getVideoAsset('videos/vault/export-06') },
    { id: 9, titleKey: 'videoShowcase.videos.export02', ...getVideoAsset('videos/vault/export-02') },
    { id: 10, titleKey: 'videoShowcase.videos.export16', ...getVideoAsset('videos/vault/export-16') },
    { id: 11, titleKey: 'videoShowcase.videos.export12', ...getVideoAsset('videos/vault/export-12') },
    { id: 12, titleKey: 'videoShowcase.videos.export05', ...getVideoAsset('videos/vault/export-05') },
    { id: 13, titleKey: 'videoShowcase.videos.export17', ...getVideoAsset('videos/vault/export-17') },
    { id: 14, titleKey: 'videoShowcase.videos.export07', ...getVideoAsset('videos/vault/export-07') },
    { id: 15, titleKey: 'videoShowcase.videos.export13', ...getVideoAsset('videos/vault/export-13') },
    { id: 16, titleKey: 'videoShowcase.videos.export08', ...getVideoAsset('videos/vault/export-08') },
    { id: 17, titleKey: 'videoShowcase.videos.export14', ...getVideoAsset('videos/vault/export-14') },
]
