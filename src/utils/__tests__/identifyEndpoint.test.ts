const originalApiUrl = process.env.EXPO_PUBLIC_IDENTIFY_API_URL;
const originalLegacyUrl = process.env.EXPO_PUBLIC_IDENTIFY_URL;

function endpoint(platform: 'web' | 'ios', current?: string, legacy?: string): string {
  if (current === undefined) delete process.env.EXPO_PUBLIC_IDENTIFY_API_URL;
  else process.env.EXPO_PUBLIC_IDENTIFY_API_URL = current;
  if (legacy === undefined) delete process.env.EXPO_PUBLIC_IDENTIFY_URL;
  else process.env.EXPO_PUBLIC_IDENTIFY_URL = legacy;
  jest.doMock('react-native', () => ({ Platform: { OS: platform } }));
  let result = '';
  jest.isolateModules(() => { result = jest.requireActual<typeof import('../identifyEndpoint')>('../identifyEndpoint').IDENTIFY_URL; });
  return result;
}

afterEach(() => {
  if (originalApiUrl === undefined) delete process.env.EXPO_PUBLIC_IDENTIFY_API_URL;
  else process.env.EXPO_PUBLIC_IDENTIFY_API_URL = originalApiUrl;
  if (originalLegacyUrl === undefined) delete process.env.EXPO_PUBLIC_IDENTIFY_URL;
  else process.env.EXPO_PUBLIC_IDENTIFY_URL = originalLegacyUrl;
  jest.dontMock('react-native');
});

it('retains the same-origin web and public native defaults', () => {
  expect(endpoint('web')).toBe('/api/identify');
  expect(endpoint('ios')).toBe('https://yaku-iku-pocket.vercel.app/api/identify');
});

it('prefers the existing release setting and supports the newer alias', () => {
  expect(endpoint('ios', ' https://current.test/api/identify ', 'https://legacy.test/api/identify')).toBe('https://current.test/api/identify');
  expect(endpoint('ios', '', 'https://legacy.test/api/identify')).toBe('https://legacy.test/api/identify');
});

it('rejects insecure non-local endpoints and credential-bearing URLs', () => {
  expect(endpoint('web', 'http://untrusted.test/api/identify')).toBe('');
  expect(endpoint('ios', 'https://user:password@app.test/api/identify')).toBe('');
  expect(endpoint('ios', '/api/identify')).toBe('');
});
