/**
 * Version of the photo-sharing disclosure. Raise it when what is sent, who
 * receives it, or why changes: stored consent then stops applying and the app
 * asks again. The server rejects requests made under an older version.
 */
export { AI_CONSENT_VERSION } from '../types/identifyProtocol';

/** Public deployment that native builds call; the web build uses its own origin. */
export const DEFAULT_IDENTIFY_URL = 'https://yaku-iku-pocket.vercel.app/api/identify';
