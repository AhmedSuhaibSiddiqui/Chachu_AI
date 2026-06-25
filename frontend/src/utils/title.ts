export function generateDynamicTitle(text: string): string {
  const lower = text.toLowerCase().trim();

  // Music check
  if (
    lower.includes('play') ||
    lower.includes('song') ||
    lower.includes('gaana') ||
    lower.includes('music') ||
    lower.includes('suno')
  ) {
    const playMatch = text.match(/(?:play|suno|gaana|song|music)\s+([^,?.!]+)/i);
    if (playMatch && playMatch[1]) {
      const name = playMatch[1].trim();
      const capName = name
        .split(/\s+/)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
      return `Music: ${capName}`;
    }
    return 'Music Recommendation';
  }

  // Coding check
  if (
    lower.includes('code') ||
    lower.includes('python') ||
    lower.includes('js') ||
    lower.includes('javascript') ||
    lower.includes('react') ||
    lower.includes('html') ||
    lower.includes('css') ||
    lower.includes('programming') ||
    lower.includes('bug') ||
    lower.includes('error') ||
    lower.includes('api') ||
    lower.includes('function')
  ) {
    return 'Coding Help';
  }

  // Cooking check
  if (
    lower.includes('recipe') ||
    lower.includes('cook') ||
    lower.includes('pasta') ||
    lower.includes('khana') ||
    lower.includes('dish') ||
    lower.includes('biryani') ||
    lower.includes('chicken') ||
    lower.includes('vegetable') ||
    lower.includes('spicy')
  ) {
    return 'Cooking Tip';
  }

  // Fallback
  const clean = text.trim();
  const truncated = clean.length > 25 ? clean.slice(0, 25) + '...' : clean;
  return truncated.charAt(0).toUpperCase() + truncated.slice(1);
}
