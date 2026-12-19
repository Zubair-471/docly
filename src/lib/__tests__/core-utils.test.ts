import { afterEach, describe, expect, it, vi } from "vitest";
import { formatBytes, formatPKR, triggerBlobDownload } from "../download";
import { ObjectUrlRegistry } from "../object-url";
import {
  applyThemeToDocument,
  getStoredTheme,
  isThemeMode,
  resolveTheme,
  saveThemePreference,
  THEME_STORAGE_KEY,
} from "../theme";
import { TOOLS_REGISTRY } from "../tools-registry";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("download utilities", () => {
  it("formats byte sizes and PKR currency safely", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(-10)).toBe("0 B");
    expect(formatBytes(Number.NaN)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.0 MB");

    expect(formatPKR(Number.NaN)).toBe("PKR 0");
    expect(formatPKR(6000.4)).toBe("PKR 6,000");
    expect(formatPKR(150000)).toBe("PKR 150,000");
  });

  it("triggers blob downloads cleanly and schedules URL revocation", () => {
    vi.useFakeTimers();
    const createSpy = vi
      .spyOn(URL, "createObjectURL")
      .mockReturnValue("blob:mock-1");
    const revokeSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    triggerBlobDownload(new Blob(["ok"]), "report.pdf");

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeSpy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1500);
    expect(revokeSpy).toHaveBeenCalledWith("blob:mock-1");
    vi.useRealTimers();
  });
});

describe("ObjectUrlRegistry", () => {
  it("tracks, selectively revokes, and clears all allocated object URLs", () => {
    let counter = 0;
    vi.spyOn(URL, "createObjectURL").mockImplementation(
      () => `blob:item-${++counter}`,
    );
    const revokeSpy = vi
      .spyOn(URL, "revokeObjectURL")
      .mockImplementation(() => {});

    const registry = new ObjectUrlRegistry();
    const u1 = registry.create(new Blob(["1"]));
    const u2 = registry.create(new Blob(["2"]));
    expect(registry.size).toBe(2);

    // Revoking an unknown or empty URL is a safe no-op
    registry.revoke(null);
    registry.revoke("blob:untracked");
    expect(registry.size).toBe(2);

    registry.revoke(u1);
    expect(revokeSpy).toHaveBeenCalledWith(u1);
    expect(registry.size).toBe(1);

    registry.revokeAll();
    expect(revokeSpy).toHaveBeenCalledWith(u2);
    expect(registry.size).toBe(0);
  });
});

describe("theme preferences", () => {
  it("validates, persists, resolves, and applies document themes", () => {
    expect(isThemeMode("light")).toBe(true);
    expect(isThemeMode("dark")).toBe(true);
    expect(isThemeMode("system")).toBe(true);
    expect(isThemeMode("neon")).toBe(false);

    expect(getStoredTheme()).toBe("system");
    saveThemePreference("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(getStoredTheme()).toBe("dark");

    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");

    applyThemeToDocument("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");

    applyThemeToDocument("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe("light");
  });
});

describe("TOOLS_REGISTRY integrity", () => {
  it("contains uniquely keyed tools with valid routes and keywords", () => {
    expect(TOOLS_REGISTRY.length).toBeGreaterThanOrEqual(12);
    const ids = new Set(TOOLS_REGISTRY.map((t) => t.id));
    const hrefs = new Set(TOOLS_REGISTRY.map((t) => t.href));
    expect(ids.size).toBe(TOOLS_REGISTRY.length);
    expect(hrefs.size).toBe(TOOLS_REGISTRY.length);

    for (const tool of TOOLS_REGISTRY) {
      expect(tool.href.startsWith("/tools/")).toBe(true);
      expect(tool.title.trim().length).toBeGreaterThan(3);
      expect(tool.keywords.length).toBeGreaterThan(0);
    }
  });
});
