import { encodeJpeg } from '../encodeJpeg';

const mockRelease = jest.fn();
const mockResize = jest.fn();
const mockSave = jest.fn();
let mockSize = { width: 4000, height: 3000 };
const mockDelete = jest.fn((_uri: string, _options?: unknown) => Promise.resolve());

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: {
    manipulate: () => ({
      resize: mockResize,
      release: mockRelease,
      renderAsync: async () => ({ ...mockSize, release: mockRelease, saveAsync: mockSave }),
    }),
  },
}));
jest.mock('expo-file-system/legacy', () => ({
  deleteAsync: (uri: string, options?: unknown) => mockDelete(uri, options),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockSize = { width: 4000, height: 3000 };
  mockSave.mockResolvedValue({ uri: 'file:///cache/ImageManipulator/x.jpg', base64: 'data:image/jpeg;base64,QUJD' });
});

describe('encodeJpeg', () => {
  it('resizes the long edge, returns raw base64, and removes the temporary file', async () => {
    await expect(encodeJpeg('file:///a.jpg', 1280, 0.7)).resolves.toBe('QUJD');
    expect(mockResize).toHaveBeenCalledWith({ width: 1280 });
    expect(mockDelete).toHaveBeenCalledWith('file:///cache/ImageManipulator/x.jpg', { idempotent: true });
    expect(mockRelease).toHaveBeenCalledTimes(3);
  });

  it('does not enlarge a small image', async () => {
    mockSize = { width: 100, height: 200 };
    await encodeJpeg('file:///a.jpg', 1280, 0.7);
    expect(mockResize).not.toHaveBeenCalled();
  });

  it('releases native objects when encoding fails', async () => {
    mockSave.mockRejectedValue(new Error('encode'));
    await expect(encodeJpeg('file:///a.jpg', 1280, 0.7)).rejects.toThrow('encode');
    expect(mockRelease).toHaveBeenCalledTimes(3);
  });
});
