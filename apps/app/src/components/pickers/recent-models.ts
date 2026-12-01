import { useCallback } from "react";
import { getDefaultStore, useAtomValue, useSetAtom } from "jotai";
import { RECENT_MODELS_LIMIT } from "@bb/domain";
import { createSyncedPreferenceAtom } from "@/lib/ui-preferences/synced-preference-atom";

const recentModelsAtom = createSyncedPreferenceAtom("modelPicker.recentModels");

const NO_RECENT_MODELS: readonly string[] = [];

export function useRecentModels(providerId: string): readonly string[] {
  const recentModels = useAtomValue(recentModelsAtom);
  return recentModels[providerId] ?? NO_RECENT_MODELS;
}

export function useRecordRecentModel(): (
  providerId: string,
  model: string,
) => void {
  const setRecentModels = useSetAtom(recentModelsAtom);
  return useCallback(
    (providerId: string, model: string) => {
      setRecentModels((current) => {
        const previous = current[providerId] ?? [];
        const next = [
          model,
          ...previous.filter((entry) => entry !== model),
        ].slice(0, RECENT_MODELS_LIMIT);
        if (
          next.length === previous.length &&
          next.every((entry, index) => entry === previous[index])
        ) {
          return current;
        }
        return { ...current, [providerId]: next };
      });
    },
    [setRecentModels],
  );
}

export function resetRecentModelsForTest(): void {
  getDefaultStore().set(recentModelsAtom, {});
}
