import { createContext } from 'react';

/** True while the screens are about to be rebuilt and dialogs must close first. */
export const RebuildingContext = createContext(false);
