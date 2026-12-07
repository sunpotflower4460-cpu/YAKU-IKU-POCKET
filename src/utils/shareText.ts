import { Platform, Share } from 'react-native';

export type ShareResult = 'shared' | 'copied' | 'downloaded';

/**
 * Share text through the system sheet. Many desktop browsers have none, so web
 * downloads a file when a name is given and otherwise copies the text. Throws
 * when nothing worked; a cancelled share sheet counts as handled.
 */
export async function shareText(message: string, fileName?: string): Promise<ShareResult> {
  if (Platform.OS !== 'web') {
    await Share.share({ message });
    return 'shared';
  }
  if (fileName) {
    const url = URL.createObjectURL(new Blob([message], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    // Revoke after the browser has started the download.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  }
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text: message });
    } catch (error) {
      if ((error as { name?: string }).name !== 'AbortError') throw error;
    }
    return 'shared';
  }
  await navigator.clipboard.writeText(message);
  return 'copied';
}
