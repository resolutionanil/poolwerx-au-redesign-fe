import { fetchSpotLightRootPage } from '../../utils/kontent';

const rootPage = 'A2 Milk Root';
const isRobotDisallow = import.meta.env.ROBOTS_DISALLOW;

const generateRobotsTxt = (disallowLinks = [], baseUrl = '') => {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

  if (isRobotDisallow === 'true' || isRobotDisallow === true) {
    return `User-agent: *
  Disallow: /

  # Sitemaps
  Sitemap: ${normalizedBaseUrl}/sitemap.xml`;
  }

  const disallowPaths = disallowLinks
    .map((item) => item.elements?.disallow_link?.value)
    .filter(Boolean)
    .map((path) => {
      return path.startsWith('/') ? path : `/${path}`;
    })
    .filter((path) => path.length > 1);

  let robotsContent = 'User-agent: *\n';

  if (disallowPaths.length > 0) {
    robotsContent += disallowPaths.map((path) => `Disallow: ${path}`).join('\n');
  } else {
    robotsContent += '# No specific disallow rules';
  }

  robotsContent += '\n\n# Sitemaps\n';
  robotsContent += `Sitemap: ${normalizedBaseUrl}/sitemap.xml`;

  return robotsContent;
};

export async function GET(siteOrigin) {
  try {
    const response = await fetchSpotLightRootPage(rootPage);
    const disAllowLinksData = response?.elements?.robots_disallow_links;
    const disallowLinks = disAllowLinksData?.linkedItems || [];
    const robotsContent = generateRobotsTxt(disallowLinks, siteOrigin);

    return new Response(robotsContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error('❌ Error generating robots.txt:', error);

    const fallbackRobots = `User-agent: *
      # No specific disallow rules

      # Sitemaps
      Sitemap: ${siteOrigin.replace(/\/+$/, '')}/sitemap.xml`;

    return new Response(fallbackRobots, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }
}
