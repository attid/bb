import { useCallback } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { createSyncedPreferenceAtom } from "@/lib/ui-preferences/synced-preference-atom";

const lastDirectoryAtom = createSyncedPreferenceAtom(
  "projectPathDialog.lastDirectory",
);

export function useRememberedProjectDirectory(
  hostId: string | null,
): string | null {
  const lastDirectories = useAtomValue(lastDirectoryAtom);
  if (hostId === null) return null;
  return lastDirectories[hostId] ?? null;
}

export function useRememberProjectDirectory(): (
  hostId: string,
  directory: string,
) => void {
  const setLastDirectories = useSetAtom(lastDirectoryAtom);
  return useCallback(
    (hostId: string, directory: string) => {
      setLastDirectories((current) =>
        current[hostId] === directory
          ? current
          : { ...current, [hostId]: directory },
      );
    },
    [setLastDirectories],
  );
}
