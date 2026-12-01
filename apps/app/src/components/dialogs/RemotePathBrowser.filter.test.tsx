// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { HostDirectoryListing } from "@bb/server-contract";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sdk } from "@/lib/sdk";
import { createQueryClientTestHarness } from "@/test/queryClientTestHarness";
import { filterDirectoryEntries, RemotePathBrowser } from "./RemotePathBrowser";

vi.mock("@/lib/sdk", () => ({
  BbHttpError: class BbHttpError extends Error {},
  sdk: {
    files: { mkdir: vi.fn() },
    hosts: { directory: vi.fn() },
  },
}));

const directory = vi.mocked(sdk.hosts.directory);

function listing(path: string, entries: string[]): HostDirectoryListing {
  return {
    directory: path,
    parent: "/home",
    entries: entries.map((name) => ({
      kind: "directory" as const,
      name,
      path: `${path}/${name}`,
    })),
    roots: ["/"],
  };
}

const HOME_ENTRIES = ["Documents", "Downloads", "Music", "Projects", "public"];

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
    function (this: HTMLElement) {
      return this.tagName === "LI" ? 28 : 224;
    },
  );
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("filterDirectoryEntries", () => {
  it("matches names case-insensitively and passes everything through for a blank query", () => {
    const entries = listing("/home/me", [
      "Projects",
      "Music",
      "notes.txt",
    ]).entries;
    expect(filterDirectoryEntries(entries, "  ")).toBe(entries);
    expect(filterDirectoryEntries(entries, "PRO")).toEqual([
      { kind: "directory", name: "Projects", path: "/home/me/Projects" },
    ]);
    expect(filterDirectoryEntries(entries, "s")).toHaveLength(3);
    expect(filterDirectoryEntries(entries, "zzz")).toEqual([]);
  });
});

describe("RemotePathBrowser folder filter", () => {
  it("narrows the list to matching entries and restores it when cleared", async () => {
    directory.mockResolvedValue(listing("/home/me", HOME_ENTRIES));
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    await screen.findByText("Projects");
    const filter = screen.getByLabelText("Filter folders");
    fireEvent.change(filter, { target: { value: "pro" } });

    expect(screen.getByText("Projects")).toBeTruthy();
    expect(screen.queryByText("Music")).toBeNull();
    expect(screen.queryByText("Documents")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: "Clear folder filter" }),
    );
    expect(await screen.findByText("Music")).toBeTruthy();
    expect(screen.getByLabelText("Filter folders")).toHaveProperty("value", "");
  });

  it("explains when nothing matches and keeps the parent navigation", async () => {
    directory.mockResolvedValue(listing("/home/me", HOME_ENTRIES));
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    await screen.findByText("Projects");
    fireEvent.change(screen.getByLabelText("Filter folders"), {
      target: { value: "zzz" },
    });

    expect(
      await screen.findByText("Nothing in this folder matches “zzz”."),
    ).toBeTruthy();
    expect(screen.queryByText("Projects")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Go to parent folder" }),
    ).not.toHaveProperty("disabled", true);
  });

  it("starts filtering when a letter is typed while a folder row has focus", async () => {
    directory.mockResolvedValue(listing("/home/me", HOME_ENTRIES));
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    const projects = await screen.findByRole("button", { name: "Projects" });
    projects.focus();
    fireEvent.keyDown(projects, { key: "d" });

    const filter = screen.getByLabelText("Filter folders");
    expect(document.activeElement).toBe(filter);
    expect(filter).toHaveProperty("value", "d");
    expect(screen.getByRole("button", { name: "Documents" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Downloads" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Projects" })).toBeNull();

    fireEvent.keyDown(filter, { key: "Escape" });
    expect(filter).toHaveProperty("value", "");
    expect(
      await screen.findByRole("button", { name: "Projects" }),
    ).toBeTruthy();
  });

  it("clears the filter when browsing into a folder", async () => {
    directory.mockImplementation(({ path }) =>
      Promise.resolve(
        path === "/home/me/Projects"
          ? listing("/home/me/Projects", ["alpha", "beta"])
          : listing("/home/me", HOME_ENTRIES),
      ),
    );
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    await screen.findByText("Projects");
    fireEvent.change(screen.getByLabelText("Filter folders"), {
      target: { value: "proj" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));

    expect(await screen.findByRole("button", { name: "alpha" })).toBeTruthy();
    expect(screen.getByLabelText("Filter folders")).toHaveProperty("value", "");
    expect(screen.getByRole("button", { name: "beta" })).toBeTruthy();
  });

  it("hides the filter for an empty folder", async () => {
    directory.mockResolvedValue(listing("/home/me", []));
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    expect(await screen.findByText("This folder is empty.")).toBeTruthy();
    expect(screen.queryByLabelText("Filter folders")).toBeNull();
  });
});

describe("RemotePathBrowser stale initial path", () => {
  it("falls back to the home directory when a remembered path is gone", async () => {
    directory.mockImplementation(({ path }) =>
      path === "/home/me/gone"
        ? Promise.reject(new Error("ENOENT: no such file or directory"))
        : Promise.resolve(listing("/home/me", HOME_ENTRIES)),
    );
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          initialPath="/home/me/gone"
          initialPathMayBeStale
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    expect(await screen.findByText("Projects")).toBeTruthy();
    expect(directory).toHaveBeenLastCalledWith(
      expect.objectContaining({ hostId: "host_atum" }),
    );
    expect(directory.mock.lastCall?.[0]).not.toHaveProperty("path");
  });

  it("does not leave a current path that cannot be read unless asked", async () => {
    directory.mockImplementation(({ path }) =>
      path === undefined
        ? Promise.resolve(listing("/home/me", HOME_ENTRIES))
        : Promise.reject(new Error("EACCES: permission denied")),
    );
    const { wrapper: Wrapper } = createQueryClientTestHarness();

    render(
      <Wrapper>
        <RemotePathBrowser
          hostId="host_atum"
          initialPath="/home/me/locked"
          allowCreateFolder={false}
          onDirectoryChange={vi.fn()}
        />
      </Wrapper>,
    );

    expect(await screen.findByText(/permission denied/)).toBeTruthy();
    expect(directory.mock.calls.filter(([args]) => !("path" in args))).toEqual(
      [],
    );
    expect(screen.queryByText("Projects")).toBeNull();
  });
});
