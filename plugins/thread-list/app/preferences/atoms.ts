import { atom, type SetStateAction, type WritableAtom } from "jotai";
import { createRevealableCollapsedAtoms } from "./revealable-collapsed-atom.js";
import { createSyncedPreferenceAtom } from "./synced-preference-atom.js";

export const sidebarFilterQueryAtom = atom("");
export const sidebarFilterActiveAtom = atom(
  (get) => get(sidebarFilterQueryAtom).trim().length > 0,
);

function whileFiltering<Value, Args extends unknown[]>(
  inner: WritableAtom<Value, Args, void>,
  filteredValue: Value,
): WritableAtom<Value, Args, void> {
  return atom(
    (get) => (get(sidebarFilterActiveAtom) ? filteredValue : get(inner)),
    (get, set, ...args: Args) => set(inner, ...args),
  );
}

const collapsedProjects = createRevealableCollapsedAtoms(
  createSyncedPreferenceAtom("collapsedProjects"),
);
export const collapsedProjectIdsAtom = whileFiltering(
  collapsedProjects.collapsed,
  [],
);
export const revealProjectIdsAtom = collapsedProjects.reveal;
const collapsedThreads = createRevealableCollapsedAtoms(
  createSyncedPreferenceAtom("collapsedThreads"),
);
export const collapsedThreadIdsAtom = whileFiltering(
  collapsedThreads.collapsed,
  [],
);
export const revealThreadIdsAtom = collapsedThreads.reveal;
const collapsedEnvironments = createRevealableCollapsedAtoms(
  createSyncedPreferenceAtom("collapsedEnvironments"),
);
export const collapsedEnvironmentIdsAtom = whileFiltering(
  collapsedEnvironments.collapsed,
  [],
);
export const revealEnvironmentIdsAtom = collapsedEnvironments.reveal;
const collapsedSidebarSections = createRevealableCollapsedAtoms(
  createSyncedPreferenceAtom("collapsedSections"),
);
export const collapsedSidebarSectionIdsAtom = whileFiltering(
  collapsedSidebarSections.collapsed,
  [],
);
export const revealSidebarSectionIdsAtom = collapsedSidebarSections.reveal;
export const sidebarSectionOrderAtom =
  createSyncedPreferenceAtom("sectionOrder");
export const sidebarManualSectionOrderAtom =
  createSyncedPreferenceAtom("manualSectionOrder");
export const sidebarMachineSectionOrderAtom = createSyncedPreferenceAtom(
  "machineSectionOrder",
);
export const sidebarHiddenGroupsAtom = whileFiltering(
  createSyncedPreferenceAtom("hiddenGroups"),
  [],
);
export const threadRowActionsAtom = createSyncedPreferenceAtom("rowActions");
export const sidebarOrganizationModeAtom =
  createSyncedPreferenceAtom("organizationMode");
export const sidebarEnvironmentGroupingAtom = createSyncedPreferenceAtom(
  "environmentGrouping",
);
export const sidebarGroupByReadStatusAtom =
  createSyncedPreferenceAtom("groupByReadStatus");
export const sidebarGroupThreadsByEnvironmentAtom = atom((get) => {
  if (get(sidebarGroupByReadStatusAtom)) return false;
  const grouping = get(sidebarEnvironmentGroupingAtom);
  if (grouping !== "auto") return grouping;
  return get(sidebarOrganizationModeAtom) !== "chronological";
});
export const sidebarChronologicalSortAtom =
  createSyncedPreferenceAtom("chronologicalSort");
export const sidebarSortDirectionAtom =
  createSyncedPreferenceAtom("sortDirection");
const collapsedThreadSections = createRevealableCollapsedAtoms(
  createSyncedPreferenceAtom("collapsedThreadSections"),
);
export const sidebarCollapsedThreadSectionsAtom = whileFiltering(
  collapsedThreadSections.collapsed,
  [],
);
export const revealThreadSectionKeysAtom = collapsedThreadSections.reveal;
const collapsedMachines = createRevealableCollapsedAtoms(
  createSyncedPreferenceAtom("collapsedMachines"),
);
export const sidebarCollapsedMachinesAtom = whileFiltering(
  collapsedMachines.collapsed,
  [],
);
export const revealMachineKeysAtom = collapsedMachines.reveal;

export const sidebarThreadLifecyclesAtom =
  createSyncedPreferenceAtom("threadLifecycles");
export const sidebarShowProviderIconsAtom =
  createSyncedPreferenceAtom("showProviderIcons");
export const sidebarShowRowMetadataAtom =
  createSyncedPreferenceAtom("showRowMetadata");
export const sidebarShowEmptyProjectsAtom = whileFiltering(
  createSyncedPreferenceAtom("showEmptyProjects"),
  false,
);
