export function groupCards(screen: string, data: any) {
  if (screen === 'mobile') {
    return data;
  }
  const smallCards = data.filter((item: any) => item.elements.has_full_height.value === false);
  const largeCards = data.filter((item: any) => item.elements.has_full_height.value === true);
  const result = [];
  const smallChunks = [];

  for (let i = 0; i < smallCards.length; i += 2) {
    smallChunks.push(smallCards.slice(i, i + 2));
  }

  const length = Math.min(smallChunks.length, largeCards.length);

  for (let i = 0; i < length; i++) {
    result.push({
      small_card: smallChunks[i],
      large_card: largeCards[i],
    });
  }

  return result;
}
