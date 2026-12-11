import { parseArgs } from "util";

import { updateCronify } from "../os/update";
import { errorLine } from "../utils/terminal";
import { addCommand } from "./commands/add";
import { changeCommand } from "./commands/change";
import { configCommand } from "./commands/config";
import { deleteCommand } from "./commands/delete";
import { editCommand } from "./commands/edit";
import { healthCommand } from "./commands/health";
import { installCommand } from "./commands/install";
import { listCommand } from "./commands/list";
import { logCommand } from "./commands/log";
import { logsCommand } from "./commands/logs";
import { pauseCommand } from "./commands/pause";
import { resumeCommand } from "./commands/resume";
import { runCommand } from "./commands/run";
import { startCommand } from "./commands/start";
import { statsCommand } from "./commands/stats";
import { stopCommand } from "./commands/stop";
import { uninstallCommand } from "./commands/uninstall";
import { validateCommand } from "./commands/validate";
import { versionCommand } from "./commands/version";
import { completionScript, shells } from "./completion";
import { fail } from "./lib/errors";
import { printCommandHelp, printHelp } from "./help";

/**
 * CLI entry handler
 * Parses arguments and routes execution to the correct command module.
 */
export async function runCli(args: string[]) {
  let positionals: string[] = [];
  let values: any = {};

  try {
    const parsed = parseArgs({
      args,
      options: {
        name: { type: "string", short: "n" },
        cmd: { type: "string", short: "c" },
        command: { type: "string" },
        schedule: { type: "string", short: "s" },
        id: { type: "string", short: "i" },
        port: { type: "string", short: "p" },
        timeout: { type: "string", short: "t" },
        retries: { type: "string", short: "r" },
        retention: { type: "string" },
        status: { type: "string" },
        search: { type: "string" },
        limit: { type: "string" },
        json: { type: "boolean" },
        all: { type: "boolean" },
        confirm: { type: "boolean" },
        full: { type: "boolean" },
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
      },
      allowPositionals: true,
      strict: false,
    });

    // parseArgs with `strict: false` widens values to `string | boolean | undefined`.
    // Each command validates the fields it actually needs, so narrow once here.
    positionals = parsed.positionals;
    values = parsed.values;
  } catch (error: any) {
    console.error(errorLine(error?.message || "Invalid arguments"));
    console.error(`Run "cronify help" for usage.`);
    process.exitCode = 1;
    return;
  }

  const command = positionals[0];

  // With strict:false a string option without its value becomes `true`.
  // Catch that here so the message names the actual flag.
  const stringOptions = [
    "name",
    "cmd",
    "command",
    "schedule",
    "id",
    "port",
    "timeout",
    "retries",
    "retention",
    "status",
    "search",
    "limit",
  ];
  for (const option of stringOptions) {
    if (values[option] === true) {
      console.error(errorLine(`Missing value for --${option}`));
      console.error(`Run "cronify help" for usage.`);
      process.exitCode = 1;
      return;
    }
  }

  try {
    // Global flags win over the command: `cronify add --help` shows help
    // instead of complaining about missing --name.
    if (values.version) {
      versionCommand();
      return;
    }

    if (!command || command === "help" || values.help) {
      const target = command === "help" ? positionals[1] : command;
      if (!target || target === "help") {
        printHelp();
        return;
      }
      if (!printCommandHelp(target)) {
        console.error(`Unknown command: ${target}`);
        console.error(`Run "cronify help" to see available commands.`);
        process.exitCode = 1;
      }
      return;
    }

    switch (command) {
      case "web": {
        startCommand();
        return;
      }

      case "add":
        return await addCommand(values);

      case "edit":
        return await editCommand(values);

      case "run":
        return await runCommand(values);

      case "pause":
        return await pauseCommand(values);

      case "resume":
        return await resumeCommand(values);

      case "delete":
        return await deleteCommand(values);

      case "list":
        return await listCommand(values);

      case "logs":
        return await logsCommand(values);

      case "log":
        return await logCommand(values);

      case "stats":
        return await statsCommand(values);

      case "validate":
        return await validateCommand(values);

      case "config":
        return await configCommand(values);

      case "install":
        return installCommand();

      case "uninstall":
        return await uninstallCommand(values);

      case "start":
        return startCommand();

      case "stop":
        return await stopCommand();

      case "change":
        return await changeCommand(values);

      case "health":
        return await healthCommand(values);

      case "version":
        return versionCommand();

      case "update":
        return updateCronify();

      case "completion": {
        const shell = positionals[1];
        if (!shell) {
          fail(`Missing shell. Choose one of: ${shells.join(", ")}`);
        }
        const script = completionScript(shell);
        if (!script) {
          fail(
            `Unsupported shell "${shell}". Choose one of: ${shells.join(", ")}`,
          );
        }
        console.info(script);
        return;
      }

      default: {
        console.error(`Unknown command: ${command}`);
        console.error(`Run "cronify help" to see available commands.`);
        process.exitCode = 1;
      }
    }
  } catch (error: any) {
    const code = error?.cause?.code ?? error?.code;

    if (code === "ECONNREFUSED" || code === "ECONNRESET") {
      console.error(
        errorLine(
          "Cannot reach the Cronify daemon. Start it with: cronify start",
        ),
      );
    } else {
      console.error(errorLine(error?.message || String(error)));
    }

    process.exitCode = 1;
  }
}
