import { describe, expect, it } from "bun:test";
import {
  helpGroups,
  printCommandHelp,
  printHelp,
  type HelpCommand,
} from "./help";

const commands: HelpCommand[] = helpGroups.flatMap((group) => group.commands);

function capture(run: () => void): string {
  const lines: string[] = [];
  const original = console.info;
  console.info = (...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  };
  try {
    run();
  } finally {
    console.info = original;
  }
  return lines.join("\n");
}

describe("help catalog", () => {
  it("documents every user-facing command", () => {
    const names = commands.map((command) => command.name);
    for (const expected of [
      "add",
      "list",
      "edit",
      "run",
      "pause",
      "resume",
      "delete",
      "validate",
      "logs",
      "log",
      "stats",
      "web",
      "start",
      "stop",
      "health",
      "config",
      "change",
      "version",
      "install",
      "update",
      "uninstall",
      "completion",
      "help",
    ]) {
      expect(names).toContain(expected);
    }
  });

  it("gives every command a summary and usage line", () => {
    for (const command of commands) {
      expect(command.summary.length).toBeGreaterThan(0);
      expect(command.usage.length).toBeGreaterThan(0);
    }
  });

  it("has unique command names", () => {
    const names = commands.map((command) => command.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("printHelp", () => {
  it("lists commands grouped with a usage hint", () => {
    const out = capture(() => printHelp());
    expect(out).toContain("Usage");
    expect(out).toContain("Tasks");
    expect(out).toContain("History");
    expect(out).toContain("Daemon");
    expect(out).toContain("Maintenance");
    expect(out).toContain("cronify help <command>");
    expect(out).toContain("--version");
  });
});

describe("printCommandHelp", () => {
  it("prints usage, options and examples for a known command", () => {
    const out = capture(() => {
      expect(printCommandHelp("add")).toBe(true);
    });
    expect(out).toContain("cronify add");
    expect(out).toContain("--name");
    expect(out).toContain("Examples");
  });

  it("returns false for an unknown command", () => {
    const out = capture(() => {
      expect(printCommandHelp("nope")).toBe(false);
    });
    expect(out).toBe("");
  });
});
