// Builds the "現物確認" checklist for a candidate plant (v3 §7.3).
//
// Keep general descriptions and safety warnings outside this checklist.
// They may discuss traditional uses or risks without supplying identifying traits.

import { Plant } from '../types';
import { TraitDefinition } from '../types/traitCheck';
import { getPlantDefinitionById } from '../data/plantDefinitions';

export function buildTraitChecklist(plant: Plant): TraitDefinition[] {
  const items: TraitDefinition[] = [
    {
      id: 'habitat',
      label: '生育場所',
      referenceHint: plant.habitat,
    },
    {
      id: 'season',
      label: '季節・時期',
      referenceHint: plant.season,
    },
  ];

  const morphologyNotes = getPlantDefinitionById(plant.id)?.morphology.notes;
  if (morphologyNotes) {
    items.push({
      id: 'appearance',
      label: '見た目の特徴',
      referenceHint: morphologyNotes,
    });
  }

  return items;
}
