import { startDaemonService, stopDaemonService } from "../../os/service";
import { successLine } from "../../utils/terminal";
import { getConfig } from "../lib/config";
import { fail, requireNumber } from "../lib/errors";
import { saveConfig } from "../../config/config";

/**
 * CLI command: change
 * Updates runtime configuration (currently supports port change)
 * and restarts the daemon service to apply changes.
 */
export async function changeCommand(values: any) {
  // Load current configuration
  const config = getConfig();

  // Validate required port argument
  if (values.port === undefined) {
    fail("Missing --port");
  }

  // Ensure port is a valid whole number
  const newPort = requireNumber(values.port, "--port must be a number");

  // Validate port range
  if (!Number.isInteger(newPort) || newPort < 1 || newPort > 65535) {
    fail("--port must be a whole number between 1 and 65535");
  }

  // Persist the updated port
  saveConfig({ ...config, port: newPort });

  console.info(successLine(`Port changed to ${newPort}.`));
  console.info("Restarting the daemon...");

  // Restart daemon to apply new configuration
  await stopDaemonService();
  startDaemonService();
}
