import { helpGroups, type HelpCommand } from "./help";

/**
 * Shell completion scripts generated from the help catalog, so completing
 * a command never offers something the CLI does not actually accept.
 */

const commands: HelpCommand[] = helpGroups.flatMap((group) => group.commands);

const shells = ["bash", "zsh", "fish"] as const;
export type Shell = (typeof shells)[number];

/** "-n, --name <name>" -> ["-n", "--name"] */
function flagTokens(command: HelpCommand): string[] {
  const tokens: string[] = [];
  for (const option of command.options ?? []) {
    for (const part of option.flags.split(",")) {
      const token = part.trim().split(" ")[0];
      if (token) tokens.push(token);
    }
  }
  tokens.push("--help", "-h");
  return [...new Set(tokens)];
}

function positionalWords(command: HelpCommand): string[] {
  return command.name === "completion" ? [...shells] : [];
}

function bash(): string {
  const names = commands.map((command) => command.name).join(" ");
  const cases = commands
    .map((command) => {
      const words = [...flagTokens(command), ...positionalWords(command)];
      return `    ${command.name}) opts="${words.join(" ")}" ;;`;
    })
    .join("\n");

  return `# cronify completion for bash
# Load with: eval "$(cronify completion bash)"
_cronify_complete() {
  local cur cmd opts
  cur="\${COMP_WORDS[COMP_CWORD]}"
  cmd="\${COMP_WORDS[1]}"

  if [[ \${COMP_CWORD} -eq 1 ]]; then
    COMPREPLY=( $(compgen -W "${names}" -- "\${cur}") )
    return 0
  fi

  case "\${cmd}" in
${cases}
    *) opts="" ;;
  esac

  COMPREPLY=( $(compgen -W "\${opts}" -- "\${cur}") )
}
complete -F _cronify_complete cronify
`;
}

function zsh(): string {
  const descriptions = commands
    .map((command) => `    '${command.name}:${command.summary}'`)
    .join("\n");
  const cases = commands
    .map((command) => {
      const words = [...flagTokens(command), ...positionalWords(command)];
      return `    ${command.name}) compadd -- ${words.join(" ")} ;;`;
    })
    .join("\n");

  return `#compdef cronify
# cronify completion for zsh
# Load with: eval "$(cronify completion zsh)"
_cronify() {
  local -a commands
  commands=(
${descriptions}
  )

  if (( CURRENT == 2 )); then
    _describe -t commands 'cronify command' commands
    return
  fi

  case "$words[2]" in
${cases}
  esac
}
compdef _cronify cronify
`;
}

/** Splits one option into its flags, whether it takes a value and its help. */
function parseOption(option: { flags: string; description: string }) {
  const [first = "", second] = option.flags
    .split(",")
    .map((part) => part.trim());
  const parts = [first, second].filter(Boolean) as string[];
  const takesValue = option.flags.includes("<");
  let long: string | undefined;
  let short: string | undefined;
  for (const part of parts) {
    const token = part.split(" ")[0] ?? "";
    if (token.startsWith("--")) long = token.slice(2);
    else if (token.startsWith("-")) short = token.slice(1);
  }
  return { long, short, takesValue, description: option.description };
}

function fish(): string {
  const lines: string[] = [
    "# cronify completion for fish",
    "# Install with: cronify completion fish > ~/.config/fish/completions/cronify.fish",
    "complete -c cronify -f",
  ];

  for (const command of commands) {
    lines.push(
      `complete -c cronify -n "__fish_use_subcommand" -a "${command.name}" -d "${command.summary.replace(/"/g, '\\"')}"`,
    );
  }

  for (const command of commands) {
    const condition = `__fish_seen_subcommand_from ${command.name}`;
    for (const option of command.options ?? []) {
      const { long, short, takesValue, description } = parseOption(option);
      const parts = ["complete -c cronify", `-n "${condition}"`];
      if (short) parts.push(`-s ${short}`);
      if (long) parts.push(`-l ${long}`);
      if (takesValue) parts.push("-r");
      parts.push(`-d "${description.replace(/"/g, '\\"')}"`);
      lines.push(parts.join(" "));
    }
    lines.push(
      `complete -c cronify -n "${condition}" -a "--help -h" -d "Show help"`,
    );
    for (const word of positionalWords(command)) {
      lines.push(
        `complete -c cronify -n "${condition}" -a "${word}" -d "${word} completion"`,
      );
    }
  }

  return `${lines.join("\n")}\n`;
}

/** Returns the completion script for a shell, or null when unsupported. */
export function completionScript(shell: string): string | null {
  if (shell === "bash") return bash();
  if (shell === "zsh") return zsh();
  if (shell === "fish") return fish();
  return null;
}

export { shells };
