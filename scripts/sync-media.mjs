import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const scripts = ['optimize-media.mjs', 'upload-r2.mjs']

for (const script of scripts) {
    const result = spawnSync(process.execPath, [path.join(__dirname, script), ...process.argv.slice(2)], {
        stdio: 'inherit',
    })
    if (result.status !== 0) {
        process.exit(result.status || 1)
    }
}
