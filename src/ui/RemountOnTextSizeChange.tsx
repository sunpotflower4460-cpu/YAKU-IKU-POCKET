import React, { Fragment, useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { RebuildingContext } from './rebuilding';

/** Long enough for an open dialog to finish closing. */
export const REMOUNT_PAUSE_MS = 600;

/**
 * React Native 0.86 does not measure text again when the iOS text size changes
 * while the app is running, which leaves it clipped until a restart. Rebuild the
 * screens instead. Saved records are kept; the open screen and photos that are
 * not saved yet are not.
 */
export function RemountOnTextSizeChange({ children }: { children: React.ReactNode }) {
  const { fontScale } = useWindowDimensions();
  const [builtFor, setBuiltFor] = useState(fontScale);
  const outdated = Platform.OS === 'ios' && builtFor !== fontScale;

  useEffect(() => {
    if (!outdated) return;
    const timer = setTimeout(() => setBuiltFor(fontScale), REMOUNT_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [outdated, fontScale]);

  // Dialogs close first; the screens are replaced once they are gone.
  return (
    <RebuildingContext.Provider value={outdated}>
      <Fragment key={builtFor}>{children}</Fragment>
    </RebuildingContext.Provider>
  );
}
