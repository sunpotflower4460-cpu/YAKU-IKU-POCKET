import { useState } from 'react';

/**
 * A modal stays on screen while it animates away. Keep rendering what it last
 * showed so it does not empty out after its value is cleared.
 */
export function useLastShown<T>(value: T | null): T | null {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) setLast(() => value);
  return value ?? last;
}
