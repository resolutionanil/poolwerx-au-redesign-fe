import { fetchSpotLightRootPage } from '../../utils/kontent';
import { fetchAllFormatedPageForAlgolia } from '~/utils/algolia/fetchAllPagesFromKontent';

const rootPage = 'A2 Milk Root';

const generateSitemapXml = (pages: any[] = [], baseUrl = '') => {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

  const escapeXml = (str) => {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xmlContent += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  xmlContent += '  <url>\n';
  xmlContent += `    <loc>${escapeXml(normalizedBaseUrl)}/</loc>\n`;
  xmlContent += `    <lastmod>${new Date().toISOString().split('T')?.[0]}</lastmod>\n`;
  xmlContent += '    <changefreq>daily</changefreq>\n';
  xmlContent += '  </url>\n';

  pages.forEach((page) => {
    if (!page.slug) return;
    const url = page.slug.startsWith('/') ? page.slug : `/${page.slug}`;
    const fullUrl = `${normalizedBaseUrl}${url}`;
    const urlWithTrailingSlash = fullUrl.endsWith('/') ? fullUrl : `${fullUrl}/`;
    const changefreq = page.type === 'page' ? 'weekly' : 'monthly';
    xmlContent += '  <url>\n';
    xmlContent += `    <loc>${escapeXml(urlWithTrailingSlash)}</loc>\n`;

    if (page.last_modified) {
      try {
        const lastMod = new Date(page.last_modified).toISOString().split('T')[0];
        xmlContent += `    <lastmod>${lastMod}</lastmod>\n`;
      } catch (e: any) {
        console.log('Invalid date for page:', e);
      }
    }

    xmlContent += `    <changefreq>${changefreq}</changefreq>\n`;
    xmlContent += '  </url>\n';
  });

  xmlContent += '</urlset>\n';
  return xmlContent;
};

export async function GET(siteOrigin) {
  try {
    const siteConfig = await fetchSpotLightRootPage(rootPage);
    const ignoredSlugs = siteConfig?.elements?.ignored_slugs_for_search?.value?.split(',') || [];
    const ignoredSitemapPaths = siteConfig?.elements?.ignored_slugs_for_sitemap?.value?.split(',') || [];
    const formattedData = await fetchAllFormatedPageForAlgolia(ignoredSlugs);

    const filteredData = formattedData.filter((page) => {
      if (!page.slug) return false;
      const normalizedSlug = page.slug.startsWith('/') ? page.slug : `/${page.slug}`;
      return !ignoredSitemapPaths.some((ignoredPath) => {
        const normalizedIgnoredPath = ignoredPath.trim().startsWith('/')
          ? ignoredPath.trim()
          : `/${ignoredPath.trim()}`;
        return normalizedSlug === normalizedIgnoredPath;
      });
    });

    const sitemapContent = generateSitemapXml(filteredData, siteOrigin);

    return new Response(sitemapContent, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error: any) {
    console.error('❌ Error generating sitemap.xml:', error);
    // Return fallback sitemap on error
    const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url>
          <loc>${siteOrigin.replace(/\/+$/, '')}/</loc>
          <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
          <changefreq>daily</changefreq>
        </url>
      </urlset>`;

    return new Response(fallbackSitemap, {
      status: 500,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=300',
      },
    });
  }
}
