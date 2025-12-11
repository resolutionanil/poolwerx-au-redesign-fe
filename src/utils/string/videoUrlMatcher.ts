type VideoType = 'youtube' | 'vimeo' | 'asset';

export type VideoParams = {
  autoplay?: '0' | '1';
  muted?: '0' | '1';
  mute?: '0' | '1';
  loop?: '0' | '1';
  controls?: '0' | '1';
  showinfo?: '0' | '1';
};

type VideoUrlMatcher = {
  videoType: VideoType;
  videoId: string;
} | null;

// Thanks to eleventy-plugin-youtube-embed
// https://github.com/gfscott/eleventy-plugin-youtube-embed/blob/main/lib/extractMatches.js
const youtubeUrlPattern =
  /(?=(\s*))\1(?:<a [^>]*?>)??(?=(\s*))\2(?:https?:\/\/)??(?:w{3}\.)??(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\/(?:watch\?v=|embed\/|shorts\/)??([A-Za-z0-9-_]{11})(?:[^\s<>]*)(?=(\s*))\4(?:<\/a>)??(?=(\s*))\5/;

// Thanks to eleventy-plugin-vimeo-embed
// https://github.com/gfscott/eleventy-plugin-vimeo-embed/blob/main/lib/extractMatches.js
const vimeoUrlPattern =
  /(?=(\s*))\1(?:<a [^>]*?>)??(?=(\s*))\2(?:https?:\/\/)??(?:w{3}\.)??(?:(?:vimeo\.com|player\.vimeo\.com\/video))\/(\d{1,20})(?:[^\s<>]*)(?=(\s*))\4(?:<\/a>)??(?=(\s*))\5/;

const vimeoIdRegExp = /^\d+$/;
const youtubeIdRegExp = /^[A-Za-z0-9-_]+$/;

const assetVideoPattern = /\.(mp4|webm|ogg)(\?.*)?$/i;

export const videoUrlMatcher = (videoUrl: string): VideoUrlMatcher => {
  // if videoUrl is id
  if (vimeoIdRegExp.test(videoUrl)) {
    return {
      videoType: 'vimeo',
      videoId: videoUrl,
    };
  } else if (youtubeIdRegExp.test(videoUrl)) {
    return {
      videoType: 'youtube',
      videoId: videoUrl,
    };
  }

  // if videoUrl is url then return id
  const youtubeMatch = videoUrl?.match(youtubeUrlPattern);
  const vimeoMatch = videoUrl?.match(vimeoUrlPattern);

  if (!!youtubeMatch && Array.isArray(youtubeMatch) && !!youtubeMatch?.[3]) {
    return {
      videoType: 'youtube',
      videoId: youtubeMatch?.[3],
    };
  } else if (!!vimeoMatch && Array.isArray(vimeoMatch) && !!vimeoMatch?.[3]) {
    return {
      videoType: 'vimeo',
      videoId: vimeoMatch?.[3],
    };
  }

  // If it's a direct video file (Kontent asset), treat as 'asset'
  if (assetVideoPattern.test(videoUrl)) {
    return {
      videoType: 'asset',
      videoId: videoUrl, // In this case, it's the full URL
    };
  }

  return null;
};

function getParams(videoUrl: string, videoParams?: VideoParams) {
  const params = new URLSearchParams();
  const videoMatch = videoUrlMatcher(videoUrl);

  // Set ONLY the default parameters based on video type
  if (videoMatch?.videoType === 'youtube') {
    // YouTube defaults: playlist=<Video ID>&loop=1&rel=0 (ALWAYS ADDED)
    params.append('playlist', videoMatch?.videoId);
    params.append('loop', '1');
    params.append('rel', '0');

    if (videoParams?.autoplay === '1') {
      params.append('autoplay', '1');
      params.append('mute', '1');
    }

    // Simple controls hiding for YouTube
    if (videoParams?.controls === '0') {
      params.append('controls', '0');
    }
  } else if (videoMatch?.videoType === 'vimeo') {
    // Vimeo defaults: loop=1 (ALWAYS ADDED)
    params.append('loop', '1');

    if (videoParams?.autoplay === '1') {
      params.append('autoplay', '1');
      params.append('muted', '1');
    }

    if (videoParams?.controls === '0') {
      params.append('controls', '0');
    }
  }

  return params;
}

export const extractVideoUrl = (videoUrl: string, videoParams?: VideoParams) => {
  const videoMatch = videoUrlMatcher(videoUrl);
  const params = getParams(videoUrl, videoParams);

  switch (videoMatch?.videoType) {
    case 'youtube':
      return `https://www.youtube.com/embed/${encodeURIComponent(videoMatch?.videoId)}?${params.toString()}`;

    case 'vimeo':
      return `https://player.vimeo.com/video/${encodeURIComponent(videoMatch?.videoId)}?${params.toString()}`;

    case 'asset':
      return `${videoMatch?.videoId}?${params.toString()}`;

    default:
      return videoUrl; // fallback
  }
};
