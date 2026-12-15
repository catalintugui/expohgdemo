#!/usr/bin/env node
/**
 * Post-build SEO: full sitemap + static HTML shells per route so crawlers
 * receive title/description/canonical and readable body content without JS.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const SITE_URL = process.env.VITE_SITE_URL || 'https://haralamb-georgescu.ro'
const TODAY = new Date().toISOString().slice(0, 10)

const PERIOD_SLUG = { a: 'romania', b: 'usa' }

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function absoluteUrl(pathname) {
  if (!pathname || pathname === '/') return `${SITE_URL}/`
  let normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  // Live host 301s page URLs to a trailing slash; keep sitemap/canonicals final.
  const isFile = /\.[a-z0-9]+$/i.test(normalized)
  if (!isFile && !normalized.endsWith('/')) normalized += '/'
  return `${SITE_URL}${normalized}`
}

function replaceMeta(html, { title, description, path: routePath, image }) {
  const url = absoluteUrl(routePath)
  const ogImage = image || `${SITE_URL}/og-poster.jpg`

  let next = html
  next = next.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
  next = next.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  )
  next = next.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${url}" />`,
  )
  next = next.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  )
  next = next.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  )
  next = next.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${url}" />`,
  )
  next = next.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
  )
  next = next.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  )
  next = next.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  )
  next = next.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
  )
  return next
}

function withEmptyRoot(html) {
  return html.replace(
    /<div id="root">[\s\S]*?<\/div>/,
    '<div id="root"></div>',
  )
}

function injectJsonLd(html, jsonLd) {
  if (!jsonLd) return html
  const script = `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  // Insert after the sitewide graph so page-specific schema is discoverable.
  return html.replace(
    /(<script type="application\/ld\+json">[\s\S]*?<\/script>)/,
    `$1\n    ${script}`,
  )
}

function injectRoot(html, bodyHtml) {
  return withEmptyRoot(html).replace(
    /<div id="root"><\/div>/,
    `<div id="root">${bodyHtml}</div>`,
  )
}

function seoShell({ heading, lead, paragraphs = [], links = [] }) {
  const paras = paragraphs
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('')
  const nav = links
    .map(
      (link) =>
        `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`,
    )
    .join('')

  // Keep crawlable links/text in the initial HTML; hide visually to avoid a
  // flash before the React app replaces #root.
  return `
    <main class="seo-prerender" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">
      <p><a href="/">Haralamb Georgescu — Arhiva Digitală</a></p>
      <h1>${escapeHtml(heading)}</h1>
      ${lead ? `<p><strong>${escapeHtml(lead)}</strong></p>` : ''}
      ${paras}
      ${nav ? `<ul>${nav}</ul>` : ''}
    </main>
  `
}

async function writeRouteHtml(template, route) {
  const filePath =
    route.path === '/'
      ? path.join(DIST, 'index.html')
      : path.join(DIST, route.path.replace(/^\//, ''), 'index.html')

  await mkdir(path.dirname(filePath), { recursive: true })

  // Legacy /exhibition redirects in the app to /exhibition/general — mirror that
  // in static meta so crawlers don't treat the old URL as a duplicate.
  const metaRoute =
    route.path === '/exhibition'
      ? { ...route, path: '/exhibition/general' }
      : route

  let html = replaceMeta(template, metaRoute)
  html = injectJsonLd(html, route.jsonLd)
  html = injectRoot(html, route.body)
  await writeFile(filePath, html, 'utf8')
}

function projectPath(project) {
  const period = PERIOD_SLUG[project.period] || 'romania'
  return `/work/${period}/${project.category}/${project.slug}`
}

function buildSitemap(urls) {
  const entries = urls
    .map(
      (entry) => `  <url>
    <loc>${absoluteUrl(entry.path)}</loc>
    <lastmod>${entry.lastmod || TODAY}</lastmod>
    <changefreq>${entry.changefreq || 'monthly'}</changefreq>
    <priority>${entry.priority ?? '0.5'}</priority>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`
}

async function main() {
  const templatePath = path.join(DIST, 'index.html')
  const roPath = path.join(ROOT, 'src/assets/ro.json')

  const [templateRaw, roRaw] = await Promise.all([
    readFile(templatePath, 'utf8'),
    readFile(roPath, 'utf8'),
  ])
  // Allow re-running after a previous SEO pass (root may already have content).
  const template = withEmptyRoot(templateRaw)
  const ro = JSON.parse(roRaw)

  const categoryLabels = {
    housing: ro.workCategories.housing,
    'public-buildings': ro.workCategories.publicBuildings,
    'exhibition-competitions': ro.workCategories.exhibitionCompetitions,
    design: ro.workCategories.design,
  }

  const workCategories = [
    'housing',
    'public-buildings',
    'exhibition-competitions',
    'design',
  ]
  const periods = [
    { slug: 'romania', label: ro.workPage.periodRomania },
    { slug: 'usa', label: ro.workPage.periodSua },
  ]

  const exhibitionSections = [
    {
      slug: 'general',
      label: ro.nav.exhibitionGeneral,
      description: ro.exhibitionPage.seoGeneralDescription,
      paragraphs: ro.exhibition.statement,
      image: absoluteUrl('/exhibition/poster.jpg'),
      priority: '0.9',
    },
    {
      slug: 'opening',
      label: ro.nav.exhibitionOpening,
      description: ro.exhibitionPage.seoOpeningDescription,
      paragraphs: [ro.exhibitionPage.openingLead],
      image: absoluteUrl('/exhibition/opening/fasui/001.jpg'),
      priority: '0.8',
    },
    {
      slug: 'related-events',
      label: ro.nav.exhibitionRelatedEvents,
      description: ro.exhibitionPage.seoRelatedEventsDescription,
      paragraphs: [ro.exhibitionPage.relatedEventsLead],
      image: absoluteUrl('/exhibition/related-events/01.jpg'),
      priority: '0.8',
    },
  ]

  const exhibitionLinks = exhibitionSections.map((section) => ({
    href: `/exhibition/${section.slug}`,
    label: `${ro.exhibitionPage.heading} — ${section.label}`,
  }))

  const sharedLinks = [
    { href: '/contribute', label: ro.nav.contribute },
    { href: '/about', label: ro.homePage.exploreAbout },
    { href: '/exhibition/general', label: ro.homePage.exploreExhibition },
    ...exhibitionLinks.slice(1),
    { href: '/work/romania/housing', label: `${ro.homePage.exploreWork} — România` },
    { href: '/work/usa/housing', label: `${ro.homePage.exploreWork} — SUA` },
  ]

  /** @type {Array<{path: string, title: string, description: string, body: string, image?: string, priority?: string, changefreq?: string, skipSitemap?: boolean, jsonLd?: object}>} */
  const routes = []

  routes.push({
    path: '/',
    title: ro.meta.title,
    description: ro.meta.description,
    priority: '1.0',
    changefreq: 'weekly',
    body: seoShell({
      heading: 'Haralamb Georgescu — Arhiva Digitală',
      lead: ro.homePage.lead,
      paragraphs: ro.homePage.body,
      links: sharedLinks,
    }),
  })

  routes.push({
    path: '/contribute',
    title: ro.contributePage.seoTitle,
    description: ro.contributePage.seoDescription,
    priority: '0.9',
    changefreq: 'monthly',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      '@id': absoluteUrl('/contribute'),
      name: ro.contributePage.seoTitle,
      description: ro.contributePage.seoDescription,
      url: absoluteUrl('/contribute'),
      inLanguage: ['ro', 'en'],
      isPartOf: {
        '@id': `${SITE_URL}/#website`,
      },
      about: {
        '@id': `${SITE_URL}/#archive`,
      },
      mainEntity: {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Arhiva Haralamb H. (Bubi) Georgescu',
        email: ro.contributePage.email,
        url: `${SITE_URL}/`,
      },
    },
    body: seoShell({
      heading: ro.contributePage.seoTitle,
      lead: ro.contributePage.heading,
      paragraphs: [
        ...ro.contributePage.intro,
        ro.contributePage.emailLine,
      ],
      links: sharedLinks.filter((link) => link.href !== '/contribute'),
    }),
  })

  routes.push({
    path: '/about',
    title: `${ro.aboutPage.heading} — ${ro.architect.name}`,
    description: ro.aboutPage.lead,
    priority: '0.9',
    body: seoShell({
      heading: `${ro.aboutPage.heading} — ${ro.architect.name}`,
      lead: ro.aboutPage.lead,
      paragraphs: ro.aboutPage.intro,
      links: sharedLinks,
    }),
  })

  for (const section of exhibitionSections) {
    const pathName = `/exhibition/${section.slug}`
    routes.push({
      path: pathName,
      title: `${section.label} — ${ro.exhibitionPage.heading} — ${ro.architect.name}`,
      description: section.description,
      image: section.image,
      priority: section.priority,
      changefreq: 'weekly',
      body: seoShell({
        heading: `${section.label} — ${ro.exhibitionPage.heading}`,
        lead: ro.exhibition.title,
        paragraphs: section.paragraphs,
        links: [
          ...exhibitionLinks.filter((link) => link.href !== pathName),
          ...sharedLinks.filter(
            (link) => !link.href.startsWith('/exhibition/'),
          ),
        ],
      }),
    })
  }

  // Legacy /exhibition index: keep a crawlable shell that canonicalizes to general.
  const generalSection = exhibitionSections[0]
  routes.push({
    path: '/exhibition',
    title: `${generalSection.label} — ${ro.exhibitionPage.heading} — ${ro.architect.name}`,
    description: generalSection.description,
    image: generalSection.image,
    // Omit from sitemap via flag; still write HTML for old URLs.
    skipSitemap: true,
    body: seoShell({
      heading: `${generalSection.label} — ${ro.exhibitionPage.heading}`,
      lead: ro.exhibition.title,
      paragraphs: [
        'Această pagină redirecționează către secțiunea Date generale a expoziției.',
        ...generalSection.paragraphs.slice(0, 1),
      ],
      links: exhibitionLinks,
    }),
  })

  for (const period of periods) {
    for (const category of workCategories) {
      const pathName = `/work/${period.slug}/${category}`
      const categoryLabel = categoryLabels[category]
      routes.push({
        path: pathName,
        title: `${categoryLabel} — ${period.label} — ${ro.architect.name}`,
        description: `${ro.workPage.lead} ${period.label} · ${categoryLabel}.`,
        priority: '0.7',
        body: seoShell({
          heading: `${categoryLabel} — ${period.label}`,
          lead: ro.workPage.lead,
          paragraphs: [
            `Proiecte din categoria ${categoryLabel}, perioada ${period.label}, documentate în Arhiva Haralamb Georgescu.`,
          ],
          links: [
            ...sharedLinks,
            ...ro.projects
              .filter(
                (p) =>
                  PERIOD_SLUG[p.period] === period.slug && p.category === category,
              )
              .slice(0, 40)
              .map((p) => ({
                href: projectPath(p),
                label: p.title,
              })),
          ],
        }),
      })
    }
  }

  for (const project of ro.projects) {
    const pathName = projectPath(project)
    const description =
      (typeof project.details?.description === 'string' &&
        project.details.description.trim()) ||
      `${project.title}. ${ro.meta.description}`
    const firstImage = (project.images || []).find(Boolean)
    const image = firstImage
      ? firstImage.startsWith('http')
        ? firstImage
        : absoluteUrl(firstImage)
      : undefined

    routes.push({
      path: pathName,
      title: `${project.title} — ${ro.architect.name}`,
      description: description.slice(0, 300),
      image,
      priority: '0.6',
      body: seoShell({
        heading: project.title,
        lead: `Proiect de ${ro.architect.name}`,
        paragraphs: [
          typeof project.details?.description === 'string'
            ? project.details.description
            : '',
          typeof project.details?.addressCurrent === 'string'
            ? project.details.addressCurrent
            : '',
        ].filter(Boolean),
        links: [
          {
            href: `/work/${PERIOD_SLUG[project.period]}/${project.category}`,
            label: 'Înapoi la categorie',
          },
          ...sharedLinks,
        ],
      }),
    })
  }

  for (const route of routes) {
    await writeRouteHtml(template, route)
  }

  const sitemap = buildSitemap(
    routes
      .filter((route) => !route.skipSitemap)
      .map((route) => ({
        path: route.path,
        priority: route.priority,
        changefreq: route.changefreq,
      })),
  )
  await writeFile(path.join(DIST, 'sitemap.xml'), sitemap, 'utf8')
  // Keep public copy in sync for local reference / non-dist deploys
  await writeFile(path.join(ROOT, 'public/sitemap.xml'), sitemap, 'utf8')

  console.log(
    `✓ SEO: wrote ${routes.length} HTML shells + sitemap.xml (${SITE_URL})`,
  )
}

main().catch((error) => {
  console.error('✗ generate-seo failed:', error)
  process.exit(1)
})
