import { describe, expect, it } from "bun:test";
import { completionScript, shells } from "./completion";
import { helpGroups } from "./help";

const commands = helpGroups.flatMap((group) => group.commands);

describe("completionScript", () => {
  it("generates bash completion for every command", () => {
    const script = completionScript("bash");
    expect(script).toContain("complete -F _cronify_complete cronify");
    for (const command of commands) {
      expect(script).toContain(command.name);
    }
    expect(script).toContain("--name");
    expect(script).toContain("bash zsh fish");
  });

  it("generates zsh completion with command descriptions", () => {
    const script = completionScript("zsh");
    expect(script).toContain("compdef _cronify cronify");
    expect(script).toContain("_describe");
    for (const command of commands) {
      expect(script).toContain(`'${command.name}:${command.summary}'`);
    }
  });

  it("generates fish completion with flags and descriptions", () => {
    const script = completionScript("fish");
    expect(script).toContain("complete -c cronify");
    expect(script).toContain("-l name");
    expect(script).toContain("-s n");
    for (const command of commands) {
      expect(script).toContain(`-a "${command.name}"`);
    }
  });

  it("lists the supported shells", () => {
    expect([...shells]).toEqual(["bash", "zsh", "fish"]);
  });

  it("returns null for an unsupported shell", () => {
    expect(completionScript("powershell")).toBeNull();
  });
});
