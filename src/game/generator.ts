import type { GeneratedPuzzle, NumberCard, Settings } from '../shared/types';
import { GENERATOR_MAX_RETRIES, NUMBER_CARDS } from '../shared/constants';
import { solve } from '../solver/engine';

export function generatePuzzle(
  settings: Settings,
  randomFn: () => number = Math.random,
): GeneratedPuzzle | null {
  const enabledNumbers: NumberCard[] = NUMBER_CARDS.filter(n => settings.numberToggles[n]);
  
  for (let attempt = 0; attempt < GENERATOR_MAX_RETRIES; attempt++) {
    const numbers: [NumberCard, NumberCard, NumberCard, NumberCard] = [
      enabledNumbers[Math.floor(randomFn() * enabledNumbers.length)]!,
      enabledNumbers[Math.floor(randomFn() * enabledNumbers.length)]!,
      enabledNumbers[Math.floor(randomFn() * enabledNumbers.length)]!,
      enabledNumbers[Math.floor(randomFn() * enabledNumbers.length)]!,
    ];
    
    const result = solve({ numbers, operatorToggles: settings.operatorToggles, timeoutMs: 2000 });
    if (result.solutions.length >= 1 && !result.timedOut) {
      return { numbers };
    }
  }
  
  return null;
}
