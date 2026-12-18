import type { Plugin } from 'vite'

const origin = 'https://strategystackai.com'

const routes = [
  {
    path: '/property-management',
    title: 'Property Management Marketing | Strategy Stack',
    description: 'Marketing for multifamily property managers. Explore ways to fill vacancies, improve lead quality, and retain residents with Strategy Stack.',
  },
  {
    path: '/how-it-works/audits',
    title: 'Free Marketing Audit | Strategy Stack',
    description: 'Request a free Strategy Stack marketing audit for a look at your website, search visibility, competitors, and practical next steps.',
  },
] as const

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function replaceOnce(html: string, pattern: RegExp, replacement: string) {
  if ([...html.matchAll(pattern)].length !== 1) {
    throw new Error('Expected exactly one HTML tag matching ' + pattern)
  }
  return html.replace(pattern, () => replacement)
}

function routeHtml(template: string, route: (typeof routes)[number]) {
  const url = origin + route.path
  const title = escapeHtml(route.title)
  const description = escapeHtml(route.description)
  let html = replaceOnce(template, /<title>[^<]*<\/title>/g, '<title>' + title + '</title>')
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"[^>]*>/g, '<link rel="canonical" href="' + url + '" />')
  for (const [attr, name, value] of [
    ['name', 'title', title],
    ['name', 'description', description],
    ['property', 'og:url', url],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['name', 'twitter:url', url],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
  ]) {
    const start = '<meta ' + attr + '="' + name + '" content="'
    html = replaceOnce(html, new RegExp(start + '[^"]*"[^>]*>', 'g'), start + value + '" />')
  }
  return html
}

export function salesRouteHtml(): Plugin {
  return {
    name: 'strategy-stack:sales-route-html',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const asset = bundle['index.html']
        if (asset?.type !== 'asset' || typeof asset.source !== 'string') {
          this.error('Expected Vite to emit index.html before generating route HTML')
          return
        }
        for (const route of routes) {
          // Cloudflare Pages serves these .html files at their extensionless paths.
          // Reuse Vite's final asset URLs and keep the original SPA entrypoint.
          this.emitFile({
            type: 'asset',
            fileName: route.path.slice(1) + '.html',
            source: routeHtml(asset.source, route),
          })
        }
      },
    },
  }
}
