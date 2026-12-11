import { describe, expect, it } from "bun:test";
import {
  formatDuration,
  formatRelative,
  successLabel,
  table,
  triggerLabel,
} from "./render";

/** Every line of a rendered table must fit inside maxWidth. */
function widestLine(text: string) {
  return Math.max(...text.split("\n").map((line) => line.length));
}

describe("table", () => {
  it("aligns columns and pads cells to the widest value", () => {
    const out = table(
      ["ID", "Name"],
      [
        ["1", "backup"],
        ["12", "sync"],
      ],
      ["right", "left"],
    );

    const lines = out.split("\n");
    expect(lines[0]).toBe("ID  Name");
    expect(lines[1]).toBe("──  ──────");
    expect(lines[2]).toBe(" 1  backup");
    expect(lines[3]).toBe("12  sync");
  });

  it("truncates long cells so the table fits the available width", () => {
    const out = table(
      ["ID", "Task", "Status"],
      [
        [
          "1",
          "a-very-long-task-name-that-should-not-wrap-anywhere",
          "Scheduled",
        ],
      ],
      ["right", "left", "left"],
      { maxWidth: 40 },
    );

    expect(widestLine(out)).toBeLessThanOrEqual(40);
    expect(out).toContain("…");
    // Short columns keep their full content.
    expect(out).toContain("Scheduled");
  });

  it("keeps headers intact when the width is only slightly narrow", () => {
    const out = table(
      ["ID", "Name", "Schedule"],
      [["1", "x".repeat(80), "*/5 * * * *"]],
      [],
      { maxWidth: 60 },
    );

    expect(out).toContain("Schedule");
    expect(widestLine(out)).toBeLessThanOrEqual(60);
  });

  it("renders an empty table without a body", () => {
    expect(table(["A", "B"], [])).toBe("A  B\n─  ─");
  });
});

describe("formatDuration", () => {
  it("formats milliseconds, seconds and minutes", () => {
    expect(formatDuration(250)).toBe("250 ms");
    expect(formatDuration(1500)).toBe("1.5 s");
    expect(formatDuration(65_000)).toBe("1m 5s");
    expect(formatDuration(null)).toBe("—");
    expect(formatDuration(undefined)).toBe("—");
  });
});

describe("formatRelative", () => {
  it("describes future and past timestamps", () => {
    const now = Date.now();
    expect(formatRelative(now + 5 * 60_000)).toStartWith("in ");
    expect(formatRelative(now - 3 * 60 * 60_000)).toEndWith(" ago");
    expect(formatRelative(now + 2 * 24 * 60 * 60_000)).toStartWith("in ");
  });

  it("returns never for missing timestamps", () => {
    expect(formatRelative(null)).toBe("never");
    expect(formatRelative(0)).toBe("never");
  });
});

describe("labels", () => {
  it("marks a zero exit code as success and others as failures", () => {
    expect(successLabel(0)).toBe("success");
    expect(successLabel(2)).toBe("exit 2");
    expect(successLabel(null)).toBe("no exit code");
  });

  it("maps log triggers to readable words", () => {
    expect(triggerLabel("manual")).toBe("manual");
    expect(triggerLabel("bulk")).toBe("bulk");
    expect(triggerLabel("schedule")).toBe("schedule");
    expect(triggerLabel(undefined)).toBe("schedule");
  });
});
