import AsyncStorage from '@react-native-async-storage/async-storage';
import { createPersistStorage } from '../persistStorage';

beforeEach(async () => {
  jest.restoreAllMocks();
  await AsyncStorage.clear();
});

describe('createPersistStorage', () => {
  it('never writes before a load has succeeded', async () => {
    await AsyncStorage.setItem('k', '{"state":{"xp":500}}');
    const { storage } = createPersistStorage(jest.fn());
    await storage.setItem('k', '{"state":{"xp":0}}');
    expect(await AsyncStorage.getItem('k')).toBe('{"state":{"xp":500}}');
  });

  it('writes once loading is confirmed and reports the result', async () => {
    const report = jest.fn();
    const { storage, allowWrites } = createPersistStorage(report);
    allowWrites();
    await storage.setItem('k', '{}');
    expect(await AsyncStorage.getItem('k')).toBe('{}');
    expect(report).toHaveBeenCalledWith(true);

    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('QuotaExceededError'));
    await storage.setItem('k', '{"a":1}');
    expect(report).toHaveBeenLastCalledWith(false);
  });

  it('keeps a copy of unreadable data before starting over', async () => {
    await AsyncStorage.setItem('k', '{"state":');
    const { storage } = createPersistStorage(jest.fn());
    expect(await storage.getItem('k')).toBeNull();
    expect(await AsyncStorage.getItem('k.corrupt')).toBe('{"state":');
  });

  it('passes a read failure on, leaving the save untouched', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('read'));
    const { storage } = createPersistStorage(jest.fn());
    await expect(storage.getItem('k')).rejects.toThrow('read');
  });
});
