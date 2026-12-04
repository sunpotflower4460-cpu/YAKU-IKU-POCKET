import { ScanResult, recognizePlant } from './mockAI';
import { ClaudeScanOutcome, recognizePlantWithClaude } from './claudeAI';
import { CapturedPhoto } from '../types/capture';
import { isDemoMode } from './appMode';

const CLAUDE_API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY ?? '';

export type ScanOutcome =
  | (ClaudeScanOutcome & { usedRealAI: true })
  | ({ status: 'identified'; usedRealAI: false } & ScanResult)
  | { status: 'error'; usedRealAI: true; message: string };

/** Analyze the photos together once the user has consented to the configured AI service. */
export async function scanPlant(
  discoveredIds: string[],
  photos: CapturedPhoto[] = [],
  aiConsentGiven: boolean = false,
): Promise<ScanOutcome> {
  if (photos.length === 0 || isDemoMode(aiConsentGiven)) {
    const result = await recognizePlant(discoveredIds);
    return { status: 'identified', usedRealAI: false, ...result };
  }

  try {
    const outcome = await recognizePlantWithClaude(photos, CLAUDE_API_KEY);
    return { ...outcome, usedRealAI: true };
  } catch (err) {
    console.warn('[AI] Plant identification failed:', err);
    return {
      status: 'error',
      usedRealAI: true,
      message: err instanceof Error ? err.message : 'unknown error',
    };
  }
}
