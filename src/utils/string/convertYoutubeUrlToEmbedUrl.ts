export function convertYoutubeUrlToEmbedUrl(url: string) {
  // Regular expressions to match the different types of YouTube URLs
  const directUrlPattern = /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([^&\s]{11})/;
  const shareUrlPattern = /^(?:https?:\/\/)?(?:www\.)?youtu\.be\/([^&\s]{11})/;
  const embedUrlPattern = /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([^&\s]{11})/;

  // Check if the URL matches the embed URL pattern
  const embedMatch = url.match(embedUrlPattern);
  if (embedMatch) {
    return url; // Return the embed URL as is
  }

  let videoId;

  // Check if the URL matches the direct URL pattern
  const directMatch = url.match(directUrlPattern);
  if (directMatch) {
    videoId = directMatch[1];
  }

  // Check if the URL matches the share URL pattern
  const shareMatch = url.match(shareUrlPattern);
  if (shareMatch) {
    videoId = shareMatch[1];
  }

  // If a video ID was found, return the embed URL
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}`;
  } else {
    // Return null or an error message if no valid video ID was found
    return null;
  }
}
