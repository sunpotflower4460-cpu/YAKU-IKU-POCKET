import { Platform, Share } from 'react-native';
import { shareText } from '../shareText';

const originalOS = Platform.OS;
const setOS = (os: string) => { (Platform as unknown as { OS: string }).OS = os; };
const setNavigator = (value: object) => {
  Object.defineProperty(globalThis, 'navigator', { value, configurable: true });
};
const originalNavigator = globalThis.navigator;

afterEach(() => {
  setOS(originalOS);
  setNavigator(originalNavigator);
  jest.restoreAllMocks();
});

describe('shareText', () => {
  it('uses the system sheet on native', async () => {
    setOS('ios');
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    await expect(shareText('hello', 'a.json')).resolves.toBe('shared');
    expect(share).toHaveBeenCalledWith({ message: 'hello' });
  });

  it('copies on a browser without a share sheet', async () => {
    setOS('web');
    const writeText = jest.fn().mockResolvedValue(undefined);
    setNavigator({ clipboard: { writeText } });
    await expect(shareText('hello')).resolves.toBe('copied');
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('treats a cancelled web share as handled and reports real failures', async () => {
    setOS('web');
    setNavigator({ share: jest.fn().mockRejectedValue(Object.assign(new Error('x'), { name: 'AbortError' })) });
    await expect(shareText('hello')).resolves.toBe('shared');
    setNavigator({ share: jest.fn().mockRejectedValue(new Error('denied')) });
    await expect(shareText('hello')).rejects.toThrow('denied');
  });
});
