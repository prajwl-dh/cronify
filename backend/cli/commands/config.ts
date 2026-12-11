import { color, successLine, warningLine } from "../../utils/terminal";
import { apiFetch } from "../lib/api";
import { getApiUrl } from "../lib/config";
import { fail } from "../lib/errors";

type Config = {
  port: number;
  defaultTimeoutMs: number;
  logRetentionDays: number;
};

type ConfigResponse = {
  config: Config;
  restartRequired?: boolean;
  purged?: number;
};

type ConfigValues = {
  port?: string;
  timeout?: string;
  retention?: string;
  json?: boolean;
};

/**
 * CLI command: config
 * Shows or updates daemon preferences. Port changes need a restart.
 */
export async function configCommand(values: ConfigValues = {}) {
  const patch: Record<string, number> = {};

  if (values.port !== undefined) {
    const port = Number(values.port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      fail("--port must be a whole number between 1 and 65535");
    }
    patch.port = port;
  }

  if (values.timeout !== undefined) {
    const seconds = Number(values.timeout);
    if (!Number.isFinite(seconds) || seconds < 0) {
      fail("--timeout must be zero or a positive number of seconds");
    }
    patch.defaultTimeoutMs = Math.round(seconds * 1000);
  }

  if (values.retention !== undefined) {
    const days = Number(values.retention);
    if (!Number.isInteger(days) || days < 0) {
      fail("--retention must be zero or a positive number of days");
    }
    patch.logRetentionDays = days;
  }

  const hasPatch = Object.keys(patch).length > 0;
  const data = (await apiFetch(`${getApiUrl()}/api/config`, {
    method: hasPatch ? "PATCH" : "GET",
    ...(hasPatch ? { body: JSON.stringify(patch) } : {}),
  })) as ConfigResponse;

  if (values.json) {
    console.info(JSON.stringify(data, null, 2));
    return;
  }

  console.info(color.bold("Cronify configuration"));
  console.info(`  port                 ${data.config.port}`);
  console.info(
    `  default timeout      ${data.config.defaultTimeoutMs ? `${Math.round(data.config.defaultTimeoutMs / 1000)}s` : "off"}`,
  );
  console.info(
    `  log retention        ${data.config.logRetentionDays ? `${data.config.logRetentionDays} days` : "forever"}`,
  );

  if (hasPatch) {
    console.info("");
    console.info(successLine("Settings saved."));
    if (data.purged) console.info(`  Removed ${data.purged} old log(s).`);
    if (data.restartRequired) {
      console.info(
        warningLine(
          `Restart the daemon to apply the new port: cronify change --port ${data.config.port}`,
        ),
      );
    }
  }
}
