import { readFileSync, writeFileSync } from 'node:fs'
const html = readFileSync('dist/index.html', 'utf8')
const asset = (path) => readFileSync('dist' + path, 'utf8')
const page = html
  .replace(
    /<script [^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' + asset(path).replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(
    /<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/,
    (_, path) => '<style>' + asset(path) + '</style>',
  )
if (!page.includes('<style>') || !page.includes('<script type="module">'))
  throw Error('Missing inline app assets')
writeFileSync('../index.html', page)
