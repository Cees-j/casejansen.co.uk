import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const jobDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/demos/job')

const pageExports = {
  'index.tsx': 'Dashboard',
  'jobs.$jobId.tsx': 'JobDetail',
  'time.tsx': 'TimeLog',
  'materials.tsx': 'Materials',
  'reports.tsx': 'Reports',
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(tsx?|css)$/.test(entry.name)) files.push(full)
  }
}

const files = []
walk(jobDir)

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8')
  const original = content

  content = content.replace(/@\//g, '@job/')

  content = content.replace(
    /export const Route = createFileRoute\([^)]+\)\(\{[\s\S]*?\}\);\s*\n/g,
    '',
  )

  content = content.replace(/import \{ createFileRoute \} from "@tanstack\/react-router";\n/g, '')
  content = content.replace(
    /import \{ createFileRoute, [^}]+\} from "@tanstack\/react-router";\n/g,
    '',
  )

  const rel = path.relative(path.join(jobDir, 'pages'), file).replace(/\\/g, '/')
  const exportName = pageExports[rel]

  if (exportName) {
    if (!content.includes('from "react-router-dom"') && !content.includes("from 'react-router-dom'")) {
      const needsLink = content.includes('<Link')
      const needsNavigate = content.includes('useNavigate')
      const needsParams = content.includes('Route.useParams') || exportName === 'JobDetail'
      const imports = []
      if (needsLink || needsNavigate || needsParams) {
        const parts = []
        if (needsLink) parts.push('Link')
        if (needsNavigate) parts.push('useNavigate')
        if (needsParams) parts.push('useParams')
        imports.push(`import { ${parts.join(', ')} } from "react-router-dom";`)
      }
      if (needsLink || needsNavigate || content.includes('jobPath')) {
        imports.push('import { jobPath } from "@job/paths";')
      }
      if (imports.length) {
        content = imports.join('\n') + '\n' + content
      }
    }

    content = content.replace(
      /const \{ jobId \} = Route\.useParams\(\);/,
      'const { jobId = "" } = useParams<{ jobId: string }>();',
    )

    content = content.replace(
      /navigate\(\{ to: "\/jobs\/\$jobId", params: \{ jobId: ([^}]+) \} \}\)/g,
      'navigate(jobPath(`/jobs/${$1}`))',
    )

    content = content.replace(/to="(\/[^"$]+)"/g, (match, p) => {
      if (p.includes('$')) return match
      return `to={jobPath('${p}')}`
    })

    if (!content.includes(`export default ${exportName}`)) {
      content = content.trimEnd() + `\n\nexport default ${exportName};\n`
    }
  }

  if (path.basename(file) === 'pagination.tsx') {
    content = content.replace(
      /import \{ ButtonProps, buttonVariants \} from "@job\/components\/ui\/button";/,
      'import type { ButtonProps } from "@job/components/ui/button";\nimport { buttonVariants } from "@job/components/ui/button";',
    )
  }

  if (path.basename(file) === 'chart.tsx' && !content.startsWith('// @ts-nocheck')) {
    content = '// @ts-nocheck\n' + content
  }

  if (path.basename(file) === 'calendar.tsx' && !content.includes('// @ts-nocheck')) {
    content = content.replace('"use client";', '// @ts-nocheck\n"use client";')
  }

  if (content !== original) {
    fs.writeFileSync(file, content)
    console.log('updated', path.relative(jobDir, file))
  }
}

console.log('done')
