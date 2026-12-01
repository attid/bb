import { describe, expect, it } from "vitest";
import {
  makePluginProject,
  makeSidebarProject,
  makeSidebarThread,
} from "./fixtures.js";
import { filterSidebarData, normalizeSidebarFilter } from "./sidebar-filter.js";
import type { SidebarData } from "./use-sidebar-data.js";

const personal = makeSidebarProject({
  ...makePluginProject({
    id: "proj_personal",
    name: "Personal",
    isPersonal: true,
  }),
});
const app = makeSidebarProject({
  ...makePluginProject({ id: "proj_app", name: "App" }),
  threads: [
    makeSidebarThread({
      id: "thr_parent",
      projectId: "proj_app",
      title: "Parent thread",
    }),
    makeSidebarThread({
      id: "thr_child",
      projectId: "proj_app",
      title: "Child thread",
    }),
  ],
});
const web = makeSidebarProject({
  ...makePluginProject({ id: "proj_web", name: "Web" }),
  threads: [
    makeSidebarThread({
      id: "thr_later",
      projectId: "proj_web",
      title: "Later thread",
      sectionId: "sec_later",
      host: { id: "host_laptop", name: "Laptop" },
      environment: {
        id: "env_web",
        name: null,
        branchName: "feature/login",
        path: null,
        providerId: null,
        isWorktree: false,
        workspaceDisplayKind: "other",
      },
    }),
  ],
});

function data(): SidebarData {
  return {
    status: "ready",
    projects: [personal, app, web],
    personalProject: personal,
    sections: [{ id: "sec_later", name: "Later", createdAt: 1, updatedAt: 1 }],
    hostsById: new Map([
      ["host_laptop", { id: "host_laptop", name: "Laptop" }],
    ]),
    projectNamesById: new Map([
      ["proj_personal", "Personal"],
      ["proj_app", "App"],
      ["proj_web", "Web"],
    ]),
  };
}

describe("normalizeSidebarFilter", () => {
  it("trims and lower-cases", () => {
    expect(normalizeSidebarFilter("  Later ")).toBe("later");
    expect(normalizeSidebarFilter("")).toBe("");
  });
});

describe("filterSidebarData", () => {
  it("returns the same data for a blank query", () => {
    const input = data();
    expect(filterSidebarData(input, "   ")).toBe(input);
  });

  it("keeps only matching threads and drops projects left empty", () => {
    const result = filterSidebarData(data(), "child");
    expect(result.projects.map((project) => project.id)).toEqual([
      "proj_personal",
      "proj_app",
    ]);
    expect(result.projects[1].threads.map((thread) => thread.id)).toEqual([
      "thr_child",
    ]);
    expect(result.personalProject?.threads).toEqual([]);
    expect(result.sections).toEqual([]);
  });

  it("shows every thread of a group whose own name matches", () => {
    const result = filterSidebarData(data(), "web");
    expect(result.projects.map((project) => project.id)).toEqual([
      "proj_personal",
      "proj_web",
    ]);
    expect(result.projects[1].threads.map((thread) => thread.id)).toEqual([
      "thr_later",
    ]);
    expect(result.sections.map((section) => section.id)).toEqual(["sec_later"]);
  });

  it("matches section, host, and branch names", () => {
    expect(filterSidebarData(data(), "later").sections).toHaveLength(1);
    expect(
      filterSidebarData(data(), "laptop").projects.flatMap((project) =>
        project.threads.map((thread) => thread.id),
      ),
    ).toEqual(["thr_later"]);
    expect(
      filterSidebarData(data(), "login").projects.flatMap((project) =>
        project.threads.map((thread) => thread.id),
      ),
    ).toEqual(["thr_later"]);
  });

  it("reuses untouched projects so the list keeps stable row identities", () => {
    const result = filterSidebarData(data(), "child");
    expect(result.projects[1]).not.toBe(app);
    expect(result.projects[0]).toBe(personal);
  });
});
