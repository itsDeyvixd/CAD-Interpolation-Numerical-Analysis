import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { MODULES } from "./sections.js";

const STORAGE_KEY = "cad_active_module";
const VALID_IDS = new Set(MODULES.map((m) => m.id));

export function getStoredModuleId() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved && VALID_IDS.has(saved) ? saved : "splines";
  } catch {
    return "splines";
  }
}

export function setStoredModuleId(id) {
  if (!VALID_IDS.has(id)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

export function resolveModuleId(searchString) {
  const params = new URLSearchParams(searchString);
  const fromUrl = params.get("modulo");
  if (fromUrl && VALID_IDS.has(fromUrl)) return fromUrl;
  return getStoredModuleId();
}

export function useActiveModule() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlParam = searchParams.get("modulo");
  const activeId = urlParam && VALID_IDS.has(urlParam) ? urlParam : getStoredModuleId();

  useEffect(() => {
    if (urlParam && VALID_IDS.has(urlParam)) {
      setStoredModuleId(urlParam);
    }
  }, [urlParam]);

  const setActiveModule = useCallback(
    (nextId) => {
      if (!VALID_IDS.has(nextId)) return;
      setStoredModuleId(nextId);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("modulo", nextId);
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams],
  );

  const activeModule = MODULES.find((m) => m.id === activeId) ?? MODULES[0];

  return { activeId, activeModule, setActiveModule };
}
