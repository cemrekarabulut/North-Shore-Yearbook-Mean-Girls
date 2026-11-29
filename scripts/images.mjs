// Use the Python already installed on Windows, macOS or Linux.
import { spawnSync } from 'node:child_process'
for (const [command, args] of [
  ['python3', []],
  ['python', []],
  ['py', ['-3']],
]) {
  const probe = spawnSync(command, [...args, '-c', 'import PIL'], {
    stdio: 'ignore',
  })
  if (probe.status !== 0) continue
  const result = spawnSync(command, [...args, 'scripts/images.py'], {
    stdio: 'inherit',
  })
  process.exit(result.status ?? 1)
}
console.error('Install Python 3 and Pillow: python -m pip install Pillow')
process.exit(1)
