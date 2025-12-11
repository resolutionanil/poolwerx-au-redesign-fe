const parseAspectRatio = (aspectRatio: string | number) => {
  if (typeof aspectRatio === 'number') return aspectRatio;

  if (typeof aspectRatio === 'string') {
    const match = aspectRatio.match(/(\d+)\s*[/:]\s*(\d+)/);

    if (match) {
      const [, num, den] = match.map(Number);
      if (den && !isNaN(num)) return num / den;
    } else {
      const numericValue = parseFloat(aspectRatio);
      if (!isNaN(numericValue)) return numericValue;
    }
  }

  return undefined;
};

export const getIframeScale = (width: number, height: number, aspectRatio: string | number) => {
  let scale = 1;

  const containerRatio = width / height;
  const videoAspectRatio = parseAspectRatio(aspectRatio);

  if (videoAspectRatio) {
    const calculateScale = Math.max(containerRatio, videoAspectRatio) / Math.min(containerRatio, videoAspectRatio);

    scale = calculateScale;

    return scale;
  }
};
