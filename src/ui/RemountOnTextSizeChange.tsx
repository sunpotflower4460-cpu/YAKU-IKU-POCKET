import React, { Fragment, useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { RebuildingContext } from './rebuilding';

/** Long enough for an open dialog to finish closing. */
export const REMOUNT_PAUSE_MS = 600;

/**
 * React Native 0.86 does not measure text again when the iOS text size changes
 * while the app is running, which leaves it clipped until a restart. Rebuild the
 * screens instead. Saved records and the current screen are kept; open dialogs,
 * typed text and photos that are not saved yet are not.
 */
export function RemountOnTextSizeChange({ children }: { children: React.ReactNode }) {
  const { fontScale } = useWindowDimensions();
  const [built, setBuilt] = useState({ fontScale, generation: 0 });
  const [started, setStarted] = useState(false);
  const rebuilding = Platform.OS === 'ios' && (started || built.fontScale !== fontScale);
  // Once dialogs start closing, finish even if the size is put back: iOS cannot
  // reopen a dialog that is still on its way out.
  if (rebuilding && !started) setStarted(true);

  useEffect(() => {
    if (!started) return;
    // Each further change restarts the pause.
    const timer = setTimeout(() => {
      setBuilt((previous) => ({ fontScale, generation: previous.generation + 1 }));
      setStarted(false);
    }, REMOUNT_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [started, fontScale]);

  // Dialogs close first; the screens are replaced once they are gone.
  return (
    <RebuildingContext.Provider value={rebuilding}>
      <Fragment key={built.generation}>{children}</Fragment>
    </RebuildingContext.Provider>
  );
}
