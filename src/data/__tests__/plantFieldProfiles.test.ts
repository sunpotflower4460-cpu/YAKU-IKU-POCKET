import { findPlantsInFieldBook, getPlantFieldProfile } from '../plantFieldProfiles';
import { PLANTS } from '../plants';

describe('individual plant information', () => {
  it('provides field notes, a credited photo, and a reference for every catalog card', () => {
    const catalog = findPlantsInFieldBook('').filter(({ kind }) => kind === 'profile');
    expect(new Set(catalog.map(({ id }) => id))).toEqual(new Set(PLANTS.map(({ id }) => id)));
    for (const plant of PLANTS) {
      const profile = getPlantFieldProfile(plant.id);
      expect(profile?.plant).toBe(plant);
      expect(profile?.notes.appearance).toBeTruthy();
      expect(profile?.notes.timing).toBeTruthy();
      expect(profile?.notes.observation).toBeTruthy();
      expect(profile?.reference?.url).toMatch(/^https:\/\//);
      expect(profile?.photo?.credit.author).toBeTruthy();
      expect(profile?.photo?.credit.license.url).toMatch(/^https:\/\//);
    }
  });

  it('keeps the two horsetail stages and the plants called hotokenoza separate', () => {
    const green = getPlantFieldProfile('p005');
    const fertile = getPlantFieldProfile('p009');
    expect(green?.reading?.id).toBe(fertile?.reading?.id);
    expect(green?.photo?.source).not.toBe(fertile?.photo?.source);
    expect(green?.notes.appearance).not.toBe(fertile?.notes.appearance);
    expect(findPlantsInFieldBook('ほとけのざ').map(({ id }) => id)).toEqual(expect.arrayContaining(['p023', 'p068']));
  });

  it('finds the catalog by alternate or scientific name and includes plants unique to the book', () => {
    expect(findPlantsInFieldBook('せるふぃーゆ')[0]?.id).toBe('h021');
    expect(findPlantsInFieldBook('　Ｃｉｃｕｔａ　ｖｉｒｏｓａ　')[0]?.id).toBe('p037');
    expect(findPlantsInFieldBook('ネジバナ')).toContainEqual(expect.objectContaining({ id: 'ladys-tresses', kind: 'reading' }));
    expect(findPlantsInFieldBook('該当しない植物の名前')).toEqual([]);
  });
});
