import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const barberDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/demos/barber')

const pageExports = {
  'index.tsx': 'Dashboard',
  'members.tsx': 'MembersPage',
  'members.$id.tsx': 'MemberProfile',
  'members.new.tsx': 'NewMember',
  'checkin.tsx': 'CheckIn',
  'visits.tsx': 'VisitsPage',
  'payments.tsx': 'PaymentsPage',
  'barbers.tsx': 'BarbersPage',
  'tiers.tsx': 'TiersPage',
  'reports.tsx': 'ReportsPage',
  'settings.tsx': 'SettingsPage',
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
walk(barberDir)

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8')
  const original = content

  content = content.replace(/@\//g, '@barber/')

  content = content.replace(
    /export const Route = createFileRoute\([^)]+\)\(\{[\s\S]*?\}\);\s*\n/g,
    '',
  )

  content = content.replace(/import \{ createFileRoute \} from "@tanstack\/react-router";\n/g, '')
  content = content.replace(
    /import \{ createFileRoute, [^}]+\} from "@tanstack\/react-router";\n/g,
    '',
  )

  const rel = path.relative(path.join(barberDir, 'pages'), file).replace(/\\/g, '/')
  const exportName = pageExports[rel]

  if (exportName) {
    if (!content.includes('from "react-router-dom"') && !content.includes("from 'react-router-dom'")) {
      const needsLink = content.includes('<Link')
      const needsNavigate = content.includes('useNavigate')
      const needsParams = content.includes('Route.useParams') || exportName === 'MemberProfile'
      const imports = []
      if (needsLink || needsNavigate || needsParams) {
        const parts = []
        if (needsLink) parts.push('Link')
        if (needsNavigate) parts.push('useNavigate')
        if (needsParams) parts.push('useParams')
        imports.push(`import { ${parts.join(', ')} } from "react-router-dom";`)
      }
      if (needsLink || needsNavigate || content.includes('barberPath')) {
        imports.push('import { barberPath } from "@barber/paths";')
      }
      if (imports.length) {
        content = imports.join('\n') + '\n' + content
      }
    }

    content = content.replace(/const \{ id \} = Route\.useParams\(\);/, 'const { id } = useParams<{ id: string }>();')

    content = content.replace(
      /to="\/members\/\$id"\s+params=\{\{ id: ([^}]+) \}\}/g,
      'to={barberPath(`/members/${$1}`)}',
    )

    content = content.replace(/to="(\/[^"$]+)"/g, (match, p) => {
      if (p.includes('$')) return match
      return `to={barberPath('${p}')}`
    })

    content = content.replace(
      /navigate\(\{ to: "\/members\/\$id", params: \{ id: ([^}]+) \} \}\)/g,
      'navigate(barberPath(`/members/${$1}`))',
    )
    content = content.replace(/navigate\(\{ to: "([^"]+)" \}\)/g, "navigate(barberPath('$1'))")

    if (!content.includes(`export default ${exportName}`)) {
      content = content.trimEnd() + `\n\nexport default ${exportName};\n`
    }
  }

  if (path.basename(file) === 'Layout.tsx') {
    content = content.replace(
      /import \{ Link, Outlet, useRouterState \} from "@tanstack\/react-router";/,
      'import { Link, Outlet, useLocation } from "react-router-dom";\nimport { barberPath, barberRelativePath } from "@barber/paths";',
    )
    content = content.replace(
      /const pathname = useRouterState\(\{ select: \(s\) => s\.location\.pathname \}\);/,
      'const { pathname } = useLocation();\n  const relativePath = barberRelativePath(pathname);',
    )
    content = content.replace(
      /\? pathname === item\.to\s*: pathname === item\.to \|\| pathname\.startsWith\(item\.to \+ "\/"\)/g,
      '? relativePath === item.to : relativePath === item.to || relativePath.startsWith(item.to + "/")',
    )
    content = content.replace(/to=\{item\.to as string\}/g, 'to={barberPath(item.to)}')
    content = content.replace(
      /const root = document\.documentElement;\s*if \(dark\) root\.classList\.add\("dark"\);\s*else root\.classList\.remove\("dark"\);/,
      `const root = document.getElementById("demo-root");
    if (!root) return;
    if (dark) root.classList.add("dark");
    else root.classList.remove("dark");`,
    )
  }

  if (path.basename(file) === 'CommandPalette.tsx') {
    content = content.replace(
      /import \{ useNavigate \} from "@tanstack\/react-router";/,
      'import { useNavigate } from "react-router-dom";\nimport { barberPath } from "@barber/paths";',
    )
    content = content.replace(
      /navigate\(\{ to: "\/members\/\$id", params: \{ id: m\.id \} \}\);/,
      'navigate(barberPath(`/members/${m.id}`));',
    )
  }

  if (content !== original) {
    fs.writeFileSync(file, content)
    console.log('updated', path.relative(barberDir, file))
  }
}

console.log('done')
