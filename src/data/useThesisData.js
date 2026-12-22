import { useEffect, useState, useSyncExternalStore } from "react";
import { createFeedStore } from "./store.js";

export default function useThesisData() {
  const [store] = useState(() => createFeedStore());
  useEffect(() => {
    store.start();
    const onVisible = () => { if (document.visibilityState === "visible") store.refreshIfOld(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      store.stop();
    };
  }, [store]);
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
