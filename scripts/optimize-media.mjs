import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import ffmpegPath from 'ffmpeg-static'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const RAW_DIR = path.join(ROOT_DIR, 'media-raw')
const OUT_DIR = path.join(ROOT_DIR, 'public', 'media')

const FORCE = process.argv.includes('--force')
const IMAGE_CONCURRENCY = 4
const VIDEO_CONCURRENCY = 2

const collator = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' })

function nfc(value) {
    return value.normalize('NFC')
}

async function exists(filePath) {
    try {
        await fs.access(filePath)
        return true
    } catch {
        return false
    }
}

async function listFiles(relDir) {
    const dir = path.join(RAW_DIR, relDir)
    const entries = await fs.readdir(dir, { withFileTypes: true })
    return entries
        .filter((entry) => entry.isFile())
        .map((entry) => ({
            name: nfc(entry.name),
            absPath: path.join(dir, entry.name),
        }))
        .sort((a, b) => collator.compare(a.name, b.name))
}

function takeExact(files, expectedCount, label) {
    if (files.length !== expectedCount) {
        throw new Error(`Expected ${expectedCount} files in "${label}", found ${files.length}`)
    }
    return files
}

function findByPrefix(files, prefix, label) {
    const normPrefix = nfc(prefix)
    const match = files.find((f) => f.name.startsWith(normPrefix))
    if (!match) {
        throw new Error(`Missing file with prefix "${prefix}" in "${label}"`)
    }
    return match
}

function findExact(files, filename, label) {
    const normName = nfc(filename)
    const match = files.find((f) => f.name === normName)
    if (!match) {
        throw new Error(`Missing exact file "${filename}" in "${label}"`)
    }
    return match
}

async function buildManifest() {
    const imageJobs = []
    const videoJobs = []

    const addImage = (srcPath, outRelBase, panoramic = false) => {
        imageJobs.push({ srcPath, outRelBase, panoramic })
    }

    const addVideo = (srcPath, outRelBase) => {
        videoJobs.push({ srcPath, outRelBase })
    }

    // 1. Novastra Posts (12)
    {
        const files = takeExact(await listFiles('novastra-pst'), 12, 'novastra-pst')
        const p1 = findExact(files, 'P1.png', 'novastra-pst')
        const nm4 = findExact(files, 'N&M Post 4 (Sıradan İmaj Kaybettirir) Post 1.png', 'novastra-pst')
        const rest = files.filter((f) => f !== p1 && f !== nm4)
        const ordered = [p1, nm4, ...rest]
        ordered.forEach((file, i) => addImage(file.absPath, `projects/novastra/pst${i + 1}`))
    }

    // 2. Novastra Stories (8 single + 1 triple panoramic)
    {
        const files = takeExact(await listFiles('novastra-str'), 9, 'novastra-str')
        const triple = findExact(files, 'STORY 3 LÜ.png', 'novastra-str')
        addImage(triple.absPath, 'projects/novastra/3str', true)
        const singles = files.filter((f) => f !== triple)
        singles.forEach((file, i) => addImage(file.absPath, `projects/novastra/str${i + 1}`))
    }

    // 3. Google Yorumlar Posts (10) & Stories (4)
    {
        const posts = takeExact(await listFiles('google-pst'), 10, 'google-pst')
        posts.forEach((file, i) => addImage(file.absPath, `projects/googleyorumlar/pst${i + 1}`))

        const stories = takeExact(await listFiles('google-str'), 4, 'google-str')
        stories.forEach((file, i) => addImage(file.absPath, `projects/googleyorumlar/str${i + 1}`))
    }

    // 4. Adana Napoli (1 triple panoramic + 2 posts + 5 stories)
    {
        const files = takeExact(await listFiles('adana napoli'), 8, 'adana napoli')
        const triple = findExact(files, 'adana napoli 3 lü str.png', 'adana napoli')
        addImage(triple.absPath, 'projects/adananapoli/3pst1', true)

        const postNames = ['Kampanya AFİŞİ (Dürüm).png', 'İnstagram.png']
        postNames.forEach((name, i) => {
            const file = findExact(files, name, 'adana napoli')
            addImage(file.absPath, `projects/adananapoli/pst${i + 1}`)
        })

        const storyNames = [
            'Açılış AFİŞİ (Dürüm).png',
            'Açılış AFİŞİ (Pizza).png',
            'Lezzetin Adresi Nerede mi.png',
            'Trendyol Yorumları Story Tasarımı.png',
            'trendyol.png',
        ]
        storyNames.forEach((name, i) => {
            const file = findExact(files, name, 'adana napoli')
            addImage(file.absPath, `projects/adananapoli/str${i + 1}`)
        })
    }

    // 5. Viva Rent A Car (3)
    {
        const files = takeExact(await listFiles('vivia rent'), 3, 'vivia rent')
        files.forEach((file, i) => addImage(file.absPath, `projects/vivacar/pst${i + 1}`))
    }

    // 6. Hacı Hakkı Usta (5 posts + 3 stories)
    {
        const files = takeExact(await listFiles('Hacı Hakkı Usta'), 8, 'Hacı Hakkı Usta')
        for (let i = 1; i <= 5; i++) {
            const file = findExact(files, `Hacı Hakkı Usta Post ${i}.png`, 'Hacı Hakkı Usta')
            addImage(file.absPath, `projects/hacihakkiusta/pst${i}`)
        }
        for (let i = 1; i <= 3; i++) {
            const file = findExact(files, `Hacı Hakkı Usta Story ${i}.png`, 'Hacı Hakkı Usta')
            addImage(file.absPath, `projects/hacihakkiusta/str${i}`)
        }
    }

    // 7. Luna Mobilya (9)
    {
        const files = takeExact(await listFiles('Luna Mobilya'), 9, 'Luna Mobilya')
        files.forEach((file, i) => addImage(file.absPath, `projects/luna-mobilya/pst${i + 1}`))
    }

    // 8. E-Ticaret (25)
    {
        const aura = takeExact(await listFiles('E ticaret/Aura Kulaklık Tasarımları'), 6, 'Aura')
        aura.forEach((file, i) => addImage(file.absPath, `ecommerce/aurakulaklik/pst${i + 1}`))

        const lynxa = takeExact(await listFiles('E ticaret/Lynxa Skin Ürün Tasarımları'), 3, 'Lynxa')
        lynxa.forEach((file, i) => addImage(file.absPath, `ecommerce/lynxaskin/pst${i + 1}`))

        const rox = takeExact(await listFiles('E ticaret/Rox Hair Saç Bakım Serumu Tasarımları'), 4, 'Rox Hair')
        rox.forEach((file, i) => addImage(file.absPath, `ecommerce/roxhair/pst${i + 1}`))

        const velor = takeExact(await listFiles('E ticaret/Velor Saat Tasarımları'), 4, 'Velor')
        velor.forEach((file, i) => addImage(file.absPath, `ecommerce/velorsaat/pst${i + 1}`))

        const veltor = takeExact(await listFiles('E ticaret/Veltor Traş Tasarımlar'), 6, 'Veltor')
        veltor.forEach((file, i) => addImage(file.absPath, `ecommerce/veltortras/pst${i + 1}`))

        const zaya = takeExact(await listFiles('E ticaret/Zaya Çanta'), 2, 'Zaya')
        zaya.forEach((file, i) => addImage(file.absPath, `ecommerce/zayacanta/pst${i + 1}`))
    }

    // 9. Instagram (6)
    {
        const files = takeExact(await listFiles('İnstagram'), 6, 'İnstagram')
        files.forEach((file, i) => addImage(file.absPath, `instagram/pst${i + 1}`))
    }

    // 10. Motion Design Videos (8) + Video Edits (4)
    {
        const files = takeExact(await listFiles('Videolar'), 12, 'Videolar')
        const motionMap = [
            ['Moonla 1080_1.webm', 'videos/motion-design/moonla'],
            ['Maprix Rank Tracker Video 4K_4.webm', 'videos/motion-design/maprix-rank-tracker'],
            ['2.webm', 'videos/motion-design/kinetic-typo'],
            ['q3_1.webm', 'videos/motion-design/dynamic-ui'],
            ['Maprix Yorum Stüdyosu Video F1 4K_1.webm', 'videos/motion-design/maprix-review-studio'],
            ['3.webm', 'videos/motion-design/transitions-fx'],
            ['1.webm', 'videos/motion-design/logo-brand'],
            ['Maprix Profil Analizi Video F1 4K_1.webm', 'videos/motion-design/maprix-profile'],
            ['Video-Edit-1.webm', 'videos/video-edits/edit-01'],
            ['Video-Edit-2.webm', 'videos/video-edits/edit-02'],
            ['Video-Edit-3.webm', 'videos/video-edits/edit-03'],
            ['Video-Edit-4.webm', 'videos/video-edits/edit-04'],
        ]
        for (const [srcName, outBase] of motionMap) {
            const file = findExact(files, srcName, 'Videolar')
            addVideo(file.absPath, outBase)
        }
    }

    // 11. Motion Posters (4)
    {
        const files = takeExact(await listFiles('Videolar/Hareketli Afişler'), 4, 'Hareketli Afişler')
        const posterMap = [
            ['Yener Çevik Konser Afişi (Webm).webm', 'videos/motion-posters/yener-cevik'],
            ['Aykut Elmas Dj Afişi (Webm).webm', 'videos/motion-posters/aykut'],
            ['Fever Party Afişi (Webm).webm', 'videos/motion-posters/fever-party'],
            ['Pear White Party Afişi (Webm).webm', 'videos/motion-posters/pearl-white-party'],
        ]
        for (const [srcName, outBase] of posterMap) {
            const file = findExact(files, srcName, 'Hareketli Afişler')
            addVideo(file.absPath, outBase)
        }
    }

    // 12. Video Vault (17)
    {
        const files = takeExact(await listFiles('Videolar/videolar-cikti-bitrate'), 17, 'videolar-cikti-bitrate')
        const exportNumbers = ['01', '02', '03', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18']
        for (const num of exportNumbers) {
            const file = findByPrefix(files, `EXPORT_${num}_`, 'videolar-cikti-bitrate')
            addVideo(file.absPath, `videos/vault/export-${num}`)
        }
    }

    if (imageJobs.length !== 94) {
        throw new Error(`Expected 94 image jobs, got ${imageJobs.length}`)
    }
    if (videoJobs.length !== 33) {
        throw new Error(`Expected 33 video jobs, got ${videoJobs.length}`)
    }

    return { imageJobs, videoJobs }
}

async function isUpToDate(srcPath, targetPaths) {
    if (FORCE) return false
    const srcStat = await fs.stat(srcPath)
    for (const target of targetPaths) {
        if (!(await exists(target))) return false
        const targetStat = await fs.stat(target)
        if (targetStat.mtimeMs < srcStat.mtimeMs) return false
    }
    return true
}

async function processImageJob(job) {
    const smWidth = job.panoramic ? 960 : 640
    const lgWidth = job.panoramic ? 1800 : 1200

    const targets = {
        smAvif: path.join(OUT_DIR, `${job.outRelBase}-sm.avif`),
        smWebp: path.join(OUT_DIR, `${job.outRelBase}-sm.webp`),
        lgAvif: path.join(OUT_DIR, `${job.outRelBase}-lg.avif`),
        lgWebp: path.join(OUT_DIR, `${job.outRelBase}-lg.webp`),
    }

    await fs.mkdir(path.dirname(targets.smAvif), { recursive: true })

    if (await isUpToDate(job.srcPath, Object.values(targets))) {
        return { skipped: true }
    }

    const base = sharp(job.srcPath).rotate()

    await Promise.all([
        base.clone().resize({ width: smWidth, withoutEnlargement: true }).avif({ quality: 54, effort: 4 }).toFile(targets.smAvif),
        base.clone().resize({ width: smWidth, withoutEnlargement: true }).webp({ quality: 80, effort: 4 }).toFile(targets.smWebp),
        base.clone().resize({ width: lgWidth, withoutEnlargement: true }).avif({ quality: 60, effort: 4 }).toFile(targets.lgAvif),
        base.clone().resize({ width: lgWidth, withoutEnlargement: true }).webp({ quality: 82, effort: 4 }).toFile(targets.lgWebp),
    ])

    return { skipped: false }
}

function runFfmpeg(args) {
    return new Promise((resolve, reject) => {
        const proc = spawn(ffmpegPath, args, { stdio: ['ignore', 'pipe', 'pipe'] })
        let stderr = ''
        proc.stderr.on('data', (chunk) => {
            stderr += chunk.toString()
        })
        proc.on('error', reject)
        proc.on('close', (code) => {
            if (code === 0) resolve()
            else reject(new Error(`ffmpeg exited with code ${code}:\n${stderr.slice(-800)}`))
        })
    })
}

async function processVideoJob(job) {
    const outMp4 = path.join(OUT_DIR, `${job.outRelBase}.mp4`)
    const outPoster = path.join(OUT_DIR, `${job.outRelBase}.webp`)
    const tempFrame = path.join(OUT_DIR, `${job.outRelBase}.frame.png`)

    await fs.mkdir(path.dirname(outMp4), { recursive: true })

    if (await isUpToDate(job.srcPath, [outMp4, outPoster])) {
        return { skipped: true }
    }

    await runFfmpeg([
        '-y',
        '-i', job.srcPath,
        '-an',
        '-vf', "scale='min(720,iw)':-2:flags=lanczos,fps=30",
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '25',
        '-maxrate', '1800k',
        '-bufsize', '3600k',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        outMp4,
    ])

    try {
        await runFfmpeg(['-y', '-ss', '0.1', '-i', job.srcPath, '-frames:v', '1', tempFrame])
    } catch {
        // Fallback to frame 0 if seek fails
    }

    if (!(await exists(tempFrame)) || (await fs.stat(tempFrame)).size === 0) {
        await runFfmpeg(['-y', '-ss', '0', '-i', job.srcPath, '-frames:v', '1', tempFrame])
    }

    await sharp(tempFrame)
        .resize({ width: 640, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toFile(outPoster)

    await fs.unlink(tempFrame).catch(() => {})

    return { skipped: false }
}

async function runPool(items, concurrency, worker, label) {
    let index = 0
    let done = 0
    let skipped = 0

    const workers = Array.from({ length: concurrency }, async () => {
        while (index < items.length) {
            const current = items[index++]
            const result = await worker(current)
            done++
            if (result?.skipped) skipped++
            if (done % 10 === 0 || done === items.length) {
                console.log(`[${label}] ${done}/${items.length} (${skipped} skipped)`)
            }
        }
    })

    await Promise.all(workers)
}

async function sumBytes(dir) {
    let imagesBytes = 0
    let videosBytes = 0
    let postersBytes = 0

    async function walk(current) {
        const entries = await fs.readdir(current, { withFileTypes: true })
        for (const entry of entries) {
            const full = path.join(current, entry.name)
            if (entry.isDirectory()) {
                await walk(full)
            } else {
                const { size } = await fs.stat(full)
                if (entry.name.endsWith('.mp4')) videosBytes += size
                else if (full.includes(`${path.sep}videos${path.sep}`) && entry.name.endsWith('.webp')) postersBytes += size
                else imagesBytes += size
            }
        }
    }

    await walk(dir)
    return { imagesBytes, videosBytes, postersBytes, totalBytes: imagesBytes + videosBytes + postersBytes }
}

async function sumRawBytes(dir) {
    let total = 0
    async function walk(current) {
        const entries = await fs.readdir(current, { withFileTypes: true })
        for (const entry of entries) {
            const full = path.join(current, entry.name)
            if (entry.isDirectory()) await walk(full)
            else total += (await fs.stat(full)).size
        }
    }
    await walk(dir)
    return total
}

function mb(bytes) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function main() {
    if (!ffmpegPath) {
        throw new Error('ffmpeg-static binary path could not be resolved.')
    }

    const { imageJobs, videoJobs } = await buildManifest()
    console.log(`Found ${imageJobs.length} images and ${videoJobs.length} videos in media-raw/`)

    await runPool(imageJobs, IMAGE_CONCURRENCY, processImageJob, 'images')
    await runPool(videoJobs, VIDEO_CONCURRENCY, processVideoJob, 'videos')

    const rawBytes = await sumRawBytes(RAW_DIR)
    const outStats = await sumBytes(OUT_DIR)

    console.log('\n--- Media Optimization Summary ---')
    console.log(`Raw input total : ${mb(rawBytes)}`)
    console.log(`Images output   : ${mb(outStats.imagesBytes)}`)
    console.log(`Videos output   : ${mb(outStats.videosBytes)}`)
    console.log(`Posters output  : ${mb(outStats.postersBytes)}`)
    console.log(`Optimized total : ${mb(outStats.totalBytes)}`)
}

main().catch((error) => {
    console.error(error)
    process.exit(1)
})
