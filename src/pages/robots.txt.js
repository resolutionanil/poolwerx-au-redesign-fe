import { GET as getRobotsFromKontent } from '~/pages/api/generate-robots';

export async function GET({ url }) {
  const siteOrigin = url.origin;

  try {
    const robotsResponse = await getRobotsFromKontent(siteOrigin);

    if (robotsResponse.ok) {
      const robotsContent = await robotsResponse.text();
      return new Response(robotsContent, {
        headers: {
          'Content-Type': 'text/plain',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } else {
      console.log(`⚠️ Failed to get robots content from API. Status: ${robotsResponse.status}`);
    }
  } catch (error) {
    console.log('❌ Error getting robots content from API:', error);
  }
  const fallbackRobots = `User-agent: *
# No specific disallow rules

# Sitemaps
Sitemap: ${siteOrigin}/sitemap.xml`;

  return new Response(fallbackRobots, {
    headers: {
      'Content-Type': 'text/plain',
    },
  });
}
