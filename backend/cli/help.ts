import pkg from "../../package.json";
import { color } from "../utils/terminal";

/**
 * Single source of truth for command documentation. It powers the general
 * help screen, `cronify help <command>` and the generated shell
 * completions, so the three can never drift apart.
 */

export type HelpOption = {
  /** Flags as shown in help, e.g. "-n, --name <name>". */
  flags: string;
  description: string;
};

export type HelpCommand = {
  name: string;
  summary: string;
  usage: string[];
  options?: HelpOption[];
  examples?: string[];
};

export type HelpGroup = {
  title: string;
  commands: HelpCommand[];
};

export const helpGroups: HelpGroup[] = [
  {
    title: "Tasks",
    commands: [
      {
        name: "add",
        summary: "Schedule a new task",
        usage: [
          "cronify add --name <name> --cmd <command> --schedule <when> [options]",
        ],
        options: [
          { flags: "-n, --name <name>", description: "Task name (required)" },
          {
            flags: "-c, --cmd <command>",
            description:
              "Shell command to run (required; --command is also accepted)",
          },
          {
            flags: "-s, --schedule <when>",
            description:
              "Cron expression, @once, or an ISO 8601 timestamp (required)",
          },
          {
            flags: "-t, --timeout <seconds>",
            description: "Kill the run after this long; 0 disables it",
          },
          {
            flags: "-r, --retries <0-10>",
            description: "Retry failed runs this many times (default 0)",
          },
        ],
        examples: [
          `cronify add --name "Backup" --cmd "tar -czf backup.tar.gz ./data" --schedule "0 2 * * *"`,
          `cronify add --name "Run once" --cmd "echo hello" --schedule "@once"`,
          `cronify add --name "Report" --cmd "./report.sh" --schedule "2026-05-20T15:30:00+05:30"`,
        ],
      },
      {
        name: "list",
        summary: "List scheduled tasks",
        usage: [
          "cronify list [--status <status>] [--search <text>] [--limit <n>] [--json]",
        ],
        options: [
          {
            flags: "--status <status>",
            description: "Filter: inactive, active, paused or obsolete",
          },
          {
            flags: "--search <text>",
            description: "Match task name or command",
          },
          {
            flags: "--limit <n>",
            description: "Show at most n tasks",
          },
          { flags: "--json", description: "Print the raw response as JSON" },
        ],
        examples: ["cronify list --status paused", "cronify list --json"],
      },
      {
        name: "edit",
        summary: "Update an existing task",
        usage: [
          "cronify edit --id <id> [--name <name>] [--cmd <command>] [--schedule <when>] [--timeout <seconds>] [--retries <0-10>]",
        ],
        options: [
          { flags: "-i, --id <id>", description: "Task id (required)" },
          { flags: "-n, --name <name>", description: "New task name" },
          { flags: "-c, --cmd <command>", description: "New shell command" },
          { flags: "-s, --schedule <when>", description: "New schedule" },
          {
            flags: "-t, --timeout <seconds>",
            description: "New timeout; 0 disables it",
          },
          {
            flags: "-r, --retries <0-10>",
            description: "New retry count",
          },
        ],
        examples: [
          `cronify edit --id 1 --schedule "0 3 * * *"`,
          `cronify edit --id 1 --cmd "echo updated" --retries 3`,
        ],
      },
      {
        name: "run",
        summary: "Run a task now",
        usage: ["cronify run --id <id>", "cronify run --all"],
        options: [
          { flags: "-i, --id <id>", description: "Task to run now" },
          { flags: "--all", description: "Run every task now" },
        ],
        examples: ["cronify run --id 2", "cronify run --all"],
      },
      {
        name: "pause",
        summary: "Pause a task without deleting it",
        usage: ["cronify pause --id <id>"],
        options: [{ flags: "-i, --id <id>", description: "Task id" }],
        examples: ["cronify pause --id 1"],
      },
      {
        name: "resume",
        summary: "Resume a paused task",
        usage: ["cronify resume --id <id>"],
        options: [{ flags: "-i, --id <id>", description: "Task id" }],
        examples: ["cronify resume --id 1"],
      },
      {
        name: "delete",
        summary: "Delete a task",
        usage: ["cronify delete --id <id>"],
        options: [{ flags: "-i, --id <id>", description: "Task id" }],
        examples: ["cronify delete --id 1"],
      },
      {
        name: "validate",
        summary: "Check a schedule and preview its next runs",
        usage: ["cronify validate --schedule <when>"],
        options: [
          {
            flags: "-s, --schedule <when>",
            description: "Cron expression, @once, or ISO 8601 (required)",
          },
        ],
        examples: [
          `cronify validate --schedule "0 2 * * *"`,
          `cronify validate --schedule "2026-05-20T15:30:00+05:30"`,
        ],
      },
    ],
  },
  {
    title: "History",
    commands: [
      {
        name: "logs",
        summary: "Show execution history",
        usage: [
          "cronify logs [--id <task_id>] [--status <success|error>] [--limit <n>] [--json]",
        ],
        options: [
          {
            flags: "-i, --id <task_id>",
            description: "Only logs for one task",
          },
          {
            flags: "--status <success|error>",
            description: "Filter by result",
          },
          { flags: "--limit <n>", description: "Show at most n entries" },
          { flags: "--json", description: "Print the raw response as JSON" },
        ],
        examples: [
          "cronify logs --status error",
          "cronify logs --id 1 --limit 5",
        ],
      },
      {
        name: "log",
        summary: "Show logs for one task (alias for logs --id)",
        usage: ["cronify log --id <task_id>"],
        options: [
          { flags: "-i, --id <task_id>", description: "Task id (required)" },
        ],
        examples: ["cronify log --id 1"],
      },
      {
        name: "stats",
        summary: "Daemon health and the last 24 hours",
        usage: ["cronify stats [--json]"],
        options: [
          { flags: "--json", description: "Print the raw overview as JSON" },
        ],
        examples: ["cronify stats", "cronify stats --json"],
      },
    ],
  },
  {
    title: "Daemon",
    commands: [
      {
        name: "web",
        summary: "Start the daemon and print the dashboard URL",
        usage: ["cronify web"],
      },
      {
        name: "start",
        summary: "Start the background daemon",
        usage: ["cronify start"],
      },
      {
        name: "stop",
        summary: "Stop the background daemon",
        usage: ["cronify stop"],
      },
      {
        name: "health",
        summary: "Check daemon, database and scheduler",
        usage: ["cronify health [--json]"],
        options: [
          { flags: "--json", description: "Print the raw health as JSON" },
        ],
        examples: ["cronify health"],
      },
      {
        name: "config",
        summary: "Show or update daemon settings",
        usage: [
          "cronify config [--port <port>] [--timeout <seconds>] [--retention <days>] [--json]",
        ],
        options: [
          {
            flags: "-p, --port <port>",
            description: "Daemon port (1-65535, needs a restart)",
          },
          {
            flags: "-t, --timeout <seconds>",
            description: "Default task timeout; 0 disables it",
          },
          {
            flags: "--retention <days>",
            description: "Delete logs older than this; 0 keeps them forever",
          },
          { flags: "--json", description: "Print the raw config as JSON" },
        ],
        examples: [
          "cronify config",
          "cronify config --timeout 120 --retention 30",
        ],
      },
      {
        name: "change",
        summary: "Change the port and restart the daemon",
        usage: ["cronify change --port <port>"],
        options: [
          { flags: "-p, --port <port>", description: "New port (required)" },
        ],
        examples: ["cronify change --port 2208"],
      },
      {
        name: "version",
        summary: "Show the installed version",
        usage: ["cronify version"],
      },
    ],
  },
  {
    title: "Maintenance",
    commands: [
      {
        name: "install",
        summary: "Install the OS service hook",
        usage: ["cronify install"],
      },
      {
        name: "update",
        summary: "Update from the latest GitHub release",
        usage: ["cronify update"],
      },
      {
        name: "uninstall",
        summary: "Remove Cronify",
        usage: ["cronify uninstall --confirm [--full]"],
        options: [
          {
            flags: "--confirm",
            description: "Actually remove Cronify (required)",
          },
          {
            flags: "--full",
            description: "Also delete tasks, logs and settings in ~/.cronify",
          },
        ],
        examples: [
          "cronify uninstall --confirm",
          "cronify uninstall --confirm --full",
        ],
      },
      {
        name: "completion",
        summary: "Print a shell completion script",
        usage: ["cronify completion <bash|zsh|fish>"],
        examples: [
          'eval "$(cronify completion bash)"',
          'eval "$(cronify completion zsh)"',
          "cronify completion fish > ~/.config/fish/completions/cronify.fish",
        ],
      },
      {
        name: "help",
        summary: "Show help for all commands or one command",
        usage: ["cronify help", "cronify help <command>"],
        examples: ["cronify help add"],
      },
    ],
  },
];

function findCommand(name: string): HelpCommand | undefined {
  for (const group of helpGroups) {
    const command = group.commands.find((entry) => entry.name === name);
    if (command) return command;
  }
  return undefined;
}

/** Prints the grouped overview of every command. */
export function printHelp() {
  console.info(
    `${color.bold(`Cronify ${pkg.version}`)}${color.dim(" · local task scheduler")}`,
  );
  console.info("");
  console.info(color.bold("Usage"));
  console.info("  cronify <command> [options]");
  console.info("  cronify help <command>");

  for (const group of helpGroups) {
    console.info("");
    console.info(color.bold(group.title));
    const width = Math.max(...group.commands.map((entry) => entry.name.length));
    for (const command of group.commands) {
      console.info(
        `  ${color.cyan(command.name.padEnd(width))}  ${command.summary}`,
      );
    }
  }

  console.info("");
  console.info(color.bold("Global options"));
  console.info(
    `  ${"-h, --help".padEnd(14)}  Show help (optionally for one command)`,
  );
  console.info(`  ${"-v, --version".padEnd(14)}  Show the installed version`);
  console.info("");
  console.info(
    color.dim(`Run "cronify help <command>" for usage and examples.`),
  );
}

/**
 * Prints detailed help for one command.
 * Returns false when the command is unknown so callers can set an exit code.
 */
export function printCommandHelp(name: string): boolean {
  const command = findCommand(name);
  if (!command) return false;

  console.info(
    `${color.bold(`cronify ${command.name}`)}${color.dim(` · ${command.summary}`)}`,
  );

  console.info("");
  console.info(color.bold("Usage"));
  for (const line of command.usage) console.info(`  ${line}`);

  if (command.options?.length) {
    console.info("");
    console.info(color.bold("Options"));
    const width = Math.max(
      ...command.options.map((option) => option.flags.length),
    );
    for (const option of command.options) {
      console.info(
        `  ${color.cyan(option.flags.padEnd(width))}  ${option.description}`,
      );
    }
  }

  if (command.examples?.length) {
    console.info("");
    console.info(color.bold("Examples"));
    for (const example of command.examples) console.info(`  ${example}`);
  }

  return true;
}
