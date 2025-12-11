import { GET as generateSitemapFromKontent } from '~/pages/api/generate-sitemap';

export async function GET({ url }) {
  const siteOrigin = url.origin;

  try {
    const sitemapResponse = await generateSitemapFromKontent(siteOrigin);

    if (sitemapResponse.ok) {
      const sitemapContent = await sitemapResponse.text();
      return new Response(sitemapContent, {
        headers: {
          'Content-Type': 'application/xml',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } else {
      console.log(`⚠️ Failed to get sitemap content. Status: ${sitemapResponse.status}`);
    }
  } catch (error) {
    console.log('❌ Error getting sitemap content:', error);
  }

  const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>${siteOrigin.replace(/\/+$/, '')}/</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
    </urlset>`;

  return new Response(fallbackSitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
