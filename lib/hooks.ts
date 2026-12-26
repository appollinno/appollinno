import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False in server HTML and during hydration, true afterwards. Use it to keep
 * controls disabled until something is listening to them. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
