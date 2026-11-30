import AsyncStorage from '@react-native-async-storage/async-storage';
import { createPersistStorage } from '../persistStorage';

const callbacks = () => ({ onWriteResult: jest.fn(), onRecovered: jest.fn() });

beforeEach(async () => {
  jest.restoreAllMocks();
  await AsyncStorage.clear();
});

describe('createPersistStorage', () => {
  it('never writes before a load has succeeded', async () => {
    await AsyncStorage.setItem('k', '{"state":{"xp":500}}');
    const { storage } = createPersistStorage(callbacks());
    await storage.setItem('k', '{"state":{"xp":0}}');
    expect(await AsyncStorage.getItem('k')).toBe('{"state":{"xp":500}}');
  });

  it('writes once loading is confirmed and reports the result', async () => {
    const report = jest.fn();
    const { storage, allowWrites } = createPersistStorage({ ...callbacks(), onWriteResult: report });
    allowWrites();
    await storage.setItem('k', '{}');
    expect(await AsyncStorage.getItem('k')).toBe('{}');
    expect(report).toHaveBeenCalledWith(true);

    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('QuotaExceededError'));
    await storage.setItem('k', '{"a":1}');
    expect(report).toHaveBeenLastCalledWith(false);
  });

  it('keeps a copy of unreadable data, reports it, and can discard the copy', async () => {
    await AsyncStorage.setItem('k', '{"state":');
    const onRecovered = jest.fn();
    const { storage, discardBackup } = createPersistStorage({ ...callbacks(), onRecovered });
    expect(await storage.getItem('k')).toBeNull();
    expect(onRecovered).toHaveBeenCalled();
    expect(await AsyncStorage.getItem('k.corrupt')).toBe('{"state":');
    await discardBackup('k');
    expect(await AsyncStorage.getItem('k.corrupt')).toBeNull();
  });

  it('passes a read failure on, leaving the save untouched', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('read'));
    const { storage } = createPersistStorage(callbacks());
    await expect(storage.getItem('k')).rejects.toThrow('read');
  });
});
