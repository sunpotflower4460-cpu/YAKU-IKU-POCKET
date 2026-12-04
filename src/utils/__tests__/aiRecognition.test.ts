import type { CapturedPhoto } from '../../types/capture';
import { scanPlant } from '../aiRecognition';
import { encodeScanPhoto } from '../encodeScanPhoto';

jest.mock('../appMode', () => ({ IDENTIFY_URL: '/api/identify', isDemoMode: () => false }));
jest.mock('../encodeScanPhoto', () => ({ encodeScanPhoto: jest.fn() }));

const photos: CapturedPhoto[] = [
  { id: 'first', uri: '/first.jpg', width: 640, height: 480, organ: 'whole' },
  { id: 'second', uri: '/second.jpg', width: 640, height: 480, organ: 'leaf' },
  { id: 'third', uri: '/third.jpg', width: 640, height: 480, organ: 'flower' },
];

afterEach(() => {
  jest.restoreAllMocks();
  jest.mocked(encodeScanPhoto).mockReset();
});

it('keeps upload and display indices aligned after excluding an unreadable image on the device', async () => {
  jest.mocked(encodeScanPhoto).mockImplementation(async (photo) => {
    if (photo.id === 'first') throw new Error('Unreadable photo');
    return 'dGVzdA==';
  });
  const fetcher = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({ status: 'unidentified', nextPhoto: 'leaf', excludedPhotos: [{ photoIndex: 1, kind: 'duplicate' }] }),
  } as Response);

  await expect(scanPlant([], photos, true)).resolves.toMatchObject({
    status: 'unidentified',
    excludedPhotos: [{ photoIndex: 0, kind: 'unreadable' }, { photoIndex: 2, kind: 'duplicate' }],
  });
  const upload = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
  expect(upload.photos.map(({ organ }: { organ: string }) => organ)).toEqual(['leaf', 'flower']);
});

it('stops on the device when every image is unreadable', async () => {
  jest.mocked(encodeScanPhoto).mockRejectedValue(new Error('Unreadable photo'));
  const fetcher = jest.spyOn(globalThis, 'fetch');
  await expect(scanPlant([], photos.slice(0, 2), true)).resolves.toMatchObject({
    status: 'photo_quality', excludedPhotos: [{ photoIndex: 0, kind: 'unreadable' }, { photoIndex: 1, kind: 'unreadable' }],
  });
  expect(fetcher).not.toHaveBeenCalled();
});
