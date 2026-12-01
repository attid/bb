import type { SidebarData } from "./use-sidebar-data.js";
import type { SidebarThread } from "./sidebar-thread.js";

export function normalizeSidebarFilter(query: string): string {
  return query.trim().toLowerCase();
}

function includesQuery(
  value: string | null | undefined,
  query: string,
): boolean {
  return value !== null && value !== undefined
    ? value.toLowerCase().includes(query)
    : false;
}

function matchesSidebarFilter(
  thread: SidebarThread,
  query: string,
  sectionNamesById: ReadonlyMap<string, string>,
  projectNamesById: ReadonlyMap<string, string>,
): boolean {
  return (
    includesQuery(thread.displayTitle, query) ||
    includesQuery(projectNamesById.get(thread.projectId), query) ||
    includesQuery(
      thread.sectionId === null
        ? undefined
        : sectionNamesById.get(thread.sectionId),
      query,
    ) ||
    includesQuery(thread.host?.name, query) ||
    includesQuery(thread.environment?.name, query) ||
    includesQuery(thread.environment?.branchName, query)
  );
}

export function filterSidebarData<Data extends SidebarData>(
  data: Data,
  query: string,
): Data {
  const normalizedQuery = normalizeSidebarFilter(query);
  if (normalizedQuery.length === 0) return data;
  const sectionNamesById = new Map(
    data.sections.map((section) => [section.id, section.name]),
  );
  const { projectNamesById } = data;
  const matches = (thread: SidebarThread) =>
    matchesSidebarFilter(
      thread,
      normalizedQuery,
      sectionNamesById,
      projectNamesById,
    );
  let changed = false;
  const projects = data.projects.flatMap((project) => {
    if (project.threads.every(matches)) return [project];
    changed = true;
    const threads = project.threads.filter(matches);
    if (threads.length === 0 && !project.isPersonal) return [];
    return [{ ...project, threads }];
  });
  const matchingSectionIds = new Set<string>();
  for (const project of projects) {
    for (const thread of project.threads) {
      if (thread.sectionId !== null && matches(thread)) {
        matchingSectionIds.add(thread.sectionId);
      }
    }
  }
  const sections = data.sections.filter((section) =>
    matchingSectionIds.has(section.id),
  );
  if (!changed && sections.length === data.sections.length) return data;
  return {
    ...data,
    projects,
    sections,
    personalProject:
      projects.find((project) => project.isPersonal) ?? data.personalProject,
  };
}
