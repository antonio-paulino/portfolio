/**
 * Calls `onTick` just after every full second, so everything that shows the time changes
 * together. For `useSyncExternalStore`: returns its own cleanup.
 */
export function everySecond(onTick: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const wait = () => {
    timer = setTimeout(() => {
      onTick();
      wait();
    }, 1005 - (Date.now() % 1000));
  };
  wait();
  return () => clearTimeout(timer);
}
