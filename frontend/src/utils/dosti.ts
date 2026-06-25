import type { Message } from '../types';

export interface DostiStats {
  score: number;
  level: number;
  title: string;
  nextLevelScore: number;
  prevLevelScore: number;
  percentage: number;
}

export function calculateDosti(messages: Message[]): DostiStats {
  if (!messages || messages.length === 0) {
    return { score: 0, level: 1, title: 'Stranger', nextLevelScore: 100, prevLevelScore: 0, percentage: 0 };
  }

  // Count domain specific queries
  const codingCount = messages.filter(
    m => m.sender === 'user' && /code|function|debug|python|javascript|react|typescript|html|css|bug|programming/i.test(m.text)
  ).length;

  const cookingCount = messages.filter(
    m => m.sender === 'user' && /cook|recipe|biryani|roti|food|egg|chicken|meat|paneer|curry|masala/i.test(m.text)
  ).length;

  const songCount = messages.filter(
    m => m.sender === 'user' && /song|gaana|music|playlist|youtube|spotify|track/i.test(m.text)
  ).length;

  // Points calculation
  const score = (messages.length * 10) + (codingCount * 15) + (cookingCount * 15) + (songCount * 10);

  // Level thresholds:
  // Level 1: 0 - 99 (Stranger)
  // Level 2: 100 - 299 (Friend)
  // Level 3: 300 - 599 (Buddy)
  // Level 4: 600 - 999 (Bestie)
  // Level 5: 1000+ (Rizz Master)

  let level = 1;
  let title = 'Stranger';
  let prevLevelScore = 0;
  let nextLevelScore = 100;

  if (score >= 1000) {
    level = 5;
    title = 'Rizz Master';
    prevLevelScore = 1000;
    nextLevelScore = 1000;
  } else if (score >= 600) {
    level = 4;
    title = 'Bestie';
    prevLevelScore = 600;
    nextLevelScore = 1000;
  } else if (score >= 300) {
    level = 3;
    title = 'Buddy';
    prevLevelScore = 300;
    nextLevelScore = 600;
  } else if (score >= 100) {
    level = 2;
    title = 'Friend';
    prevLevelScore = 100;
    nextLevelScore = 300;
  }

  const range = nextLevelScore - prevLevelScore;
  const percentage = range === 0 ? 100 : Math.min(100, Math.max(0, ((score - prevLevelScore) / range) * 100));

  return { score, level, title, nextLevelScore, prevLevelScore, percentage };
}
