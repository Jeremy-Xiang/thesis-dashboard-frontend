import { useCallback, useState } from "react";
import { browserStorage, readStoredList, writeStoredList } from "./storage.js";

/* A set of strings that survives reload where storage is available. */
export default function useStoredSet(key) {
  const [set, setSet] = useState(() => new Set(readStoredList(browserStorage(), key)));
  const toggle = useCallback((value) => {
    setSet((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      writeStoredList(browserStorage(), key, [...next]);
      return next;
    });
  }, [key]);
  return [set, toggle];
}
