import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { S3Client, HeadObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const MEDIA_DIR = path.join(ROOT_DIR, 'public', 'media')

const DRY_RUN = process.argv.includes('--dry-run')
const FORCE = process.argv.includes('--force')
const CONCURRENCY = 6
const CACHE_CONTROL = 'public, max-age=31536000, immutable'

const MIME_TYPES = {
    '.avif': 'image/avif',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
}

function loadEnvFile(filename) {
    const filePath = path.join(ROOT_DIR, filename)
    if (!fsSync.existsSync(filePath)) return

    const content = fsSync.readFileSync(filePath, 'utf8')
    for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim()
        if (!line || line.startsWith('#')) continue

        const eqIndex = line.indexOf('=')
        if (eqIndex === -1) continue

        const key = line.slice(0, eqIndex).trim()
        let value = line.slice(eqIndex + 1).trim()
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1)
        }

        if (key && process.env[key] === undefined) {
            process.env[key] = value
        }
    }
}

async function collectFiles(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    const results = []

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        if (entry.isDirectory()) {
            results.push(...(await collectFiles(fullPath)))
        } else if (entry.isFile()) {
            const stat = await fs.stat(fullPath)
            const relPosix = path.relative(MEDIA_DIR, fullPath).split(path.sep).join('/')
            const ext = path.extname(entry.name).toLowerCase()
            results.push({
                absPath: fullPath,
                key: relPosix,
                size: stat.size,
                contentType: MIME_TYPES[ext] || 'application/octet-stream',
            })
        }
    }

    return results.sort((a, b) => a.key.localeCompare(b.key))
}

function formatMB(bytes) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function remoteMatchesSize(client, bucket, key, localSize) {
    try {
        const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
        return head.ContentLength === localSize
    } catch {
        return false
    }
}

async function main() {
    loadEnvFile('.env.local')
    loadEnvFile('.env')

    if (!fsSync.existsSync(MEDIA_DIR)) {
        throw new Error(`Media directory not found: ${MEDIA_DIR}. Run "npm run media:optimize" first.`)
    }

    const files = await collectFiles(MEDIA_DIR)
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0)

    console.log(`Scanned ${files.length} files (${formatMB(totalBytes)}) in public/media/`)

    if (DRY_RUN) {
        console.log('\n[DRY RUN] Sample object keys and headers:')
        for (const sample of files.slice(0, 6)) {
            console.log(`  - ${sample.key} | ${sample.contentType} | ${formatMB(sample.size)} | Cache-Control: ${CACHE_CONTROL}`)
        }
        console.log(`\nDry run complete. ${files.length} files ready to upload.`)
        return
    }

    const requiredEnv = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET_NAME']
    const missing = requiredEnv.filter((name) => !process.env[name])
    if (missing.length > 0) {
        throw new Error(
            `Missing Cloudflare R2 credentials in .env.local or environment: ${missing.join(', ')}\n` +
            'Copy .env.example to .env.local and fill in your R2 credentials before running npm run media:upload.'
        )
    }

    const client = new S3Client({
        region: 'auto',
        endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
            accessKeyId: process.env.R2_ACCESS_KEY_ID,
            secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
        },
    })

    const bucket = process.env.R2_BUCKET_NAME
    let index = 0
    let uploaded = 0
    let skipped = 0
    let uploadedBytes = 0

    const workers = Array.from({ length: CONCURRENCY }, async () => {
        while (index < files.length) {
            const file = files[index++]

            if (!FORCE && (await remoteMatchesSize(client, bucket, file.key, file.size))) {
                skipped++
            } else {
                const body = await fs.readFile(file.absPath)
                await client.send(
                    new PutObjectCommand({
                        Bucket: bucket,
                        Key: file.key,
                        Body: body,
                        ContentType: file.contentType,
                        CacheControl: CACHE_CONTROL,
                    })
                )
                uploaded++
                uploadedBytes += file.size
            }

            const processed = uploaded + skipped
            if (processed % 25 === 0 || processed === files.length) {
                console.log(`[r2] ${processed}/${files.length} (uploaded: ${uploaded}, skipped: ${skipped})`)
            }
        }
    })

    await Promise.all(workers)

    console.log('\n--- R2 Upload Summary ---')
    console.log(`Bucket   : ${bucket}`)
    console.log(`Uploaded : ${uploaded} files (${formatMB(uploadedBytes)})`)
    console.log(`Skipped  : ${skipped} files (already up to date)`)
}

main().catch((error) => {
    console.error(`\n[R2 Upload Error] ${error.message}`)
    process.exit(1)
})
