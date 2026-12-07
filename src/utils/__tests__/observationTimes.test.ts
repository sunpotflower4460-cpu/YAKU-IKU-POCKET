import { observationTimes } from '../observationTimes';

describe('observationTimes', () => {
  it('counts identified and unidentified observations alike', () => {
    expect(
      observationTimes(
        [{ id: 's', plantId: 'p', scannedAt: '2026-11-30T01:00:00.000Z' }] as never,
        [{ id: 'u', observedAt: '2026-11-29T01:00:00.000Z' }]
      )
    ).toEqual(['2026-11-30T01:00:00.000Z', '2026-11-29T01:00:00.000Z']);
  });
});
