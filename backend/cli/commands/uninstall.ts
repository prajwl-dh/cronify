import { stopDaemonService } from "../../os/service";
import { uninstallDaemon } from "../../os/uninstall";
import { warningLine } from "../../utils/terminal";

/**
 * CLI command: uninstall
 * Removes the Cronify daemon and all related data.
 *
 * Safety note:
 * Requires explicit confirmation to prevent accidental data loss.
 */
export async function uninstallCommand(values: any) {
  // Warn user about destructive operation
  console.warn(warningLine("This will remove the Cronify daemon and binary."));

  // Require explicit confirmation flag before proceeding
  if (!values.confirm) {
    console.warn("Nothing was removed.");
    console.warn("To confirm, run: cronify uninstall --confirm");
    process.exitCode = 1;
    return;
  }

  if (values.full) {
    console.warn(
      warningLine(
        "--full detected: this WILL delete all user data (~/.cronify)",
      ),
    );
  }

  // Stop running daemon before uninstalling
  await stopDaemonService();

  // Perform full cleanup of installation and data
  await uninstallDaemon(values);
}
