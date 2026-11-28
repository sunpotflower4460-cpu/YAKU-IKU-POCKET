import { useWindowDimensions } from 'react-native';
import { useClientReady } from '../utils/useClientReady';

const initialWebDimensions = { width: 390, height: 844, scale: 1, fontScale: 1 };

/** Keep the exported markup and hydration on the same layout before adapting to the viewport. */
export function useLayoutDimensions() {
  const dimensions = useWindowDimensions();
  const clientReady = useClientReady();
  return clientReady ? dimensions : initialWebDimensions;
}
