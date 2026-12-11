import { spawnSync } from "node:child_process";
import { initConfig } from "../config/config";
import { color, errorLine, successLine, warningLine } from "../utils/terminal";

/**
 * Starts the Cronify daemon service
 * using the native service manager
 * for the current operating system.
 */
export function startDaemonService() {
  const os = process.platform;

  try {
    // macOS launchd service
    if (os === "darwin") {
      const result = spawnSync("launchctl", ["start", "com.cronify.daemon"], {
        stdio: "inherit",
      });
      if (result.status !== 0) {
        throw new Error("launchctl could not start com.cronify.daemon");
      }
    }

    // Linux systemd service
    else if (os === "linux") {
      const result = spawnSync(
        "systemctl",
        ["--user", "start", "cronify.service"],
        { stdio: "inherit" },
      );
      if (result.status !== 0) {
        throw new Error("systemctl could not start cronify.service");
      }
    }

    // Windows scheduled task
    if (os === "win32") {
      const result = spawnSync("schtasks", ["/run", "/tn", "CronifyDaemon"], {
        stdio: "pipe",
        encoding: "utf-8",
      });

      if (result.status !== 0) {
        throw new Error(result.stderr || "Failed to start task");
      }
    }

    console.info(successLine("Cronify daemon started."));
    console.info(
      `  Dashboard: ${color.cyan(`http://127.0.0.1:${initConfig().port}`)}`,
    );
  } catch (error) {
    console.error(
      errorLine(
        "Failed to start the daemon service. Is it installed? Try: cronify install",
      ),
    );
  }
}

/**
 * Stops the Cronify daemon service gracefully.
 */
export async function stopDaemonService() {
  const os = process.platform;
  const config = initConfig();

  console.info("Stopping the Cronify daemon...");

  let stopped = false;

  try {
    // macOS launchd service
    if (os === "darwin") {
      const result = spawnSync("launchctl", ["stop", "com.cronify.daemon"], {
        stdio: "inherit",
      });
      stopped = result.status === 0;

      // Send shutdown signal to the running daemon
      try {
        await fetch(`http://127.0.0.1:${config.port}/api/shutdown`, {
          method: "POST",
        });
        stopped = true;
        await new Promise((r) => setTimeout(r, 1500));
      } catch {
        // The daemon may not be running; launchctl may still have stopped it.
      }
    }

    // Linux systemd service
    else if (os === "linux") {
      const result = spawnSync(
        "systemctl",
        ["--user", "stop", "cronify.service"],
        { stdio: "inherit" },
      );
      stopped = result.status === 0;
    }

    // Windows scheduled task
    if (os === "win32") {
      try {
        await fetch(`http://127.0.0.1:${config.port}/api/shutdown`, {
          method: "POST",
        });
        stopped = true;
        await new Promise((r) => setTimeout(r, 1500));
      } catch {
        // Nothing was listening; report below.
      }
    }

    if (stopped) {
      console.info(successLine("Cronify daemon stopped."));
    } else {
      console.warn(warningLine("Cronify daemon was not running."));
    }
  } catch (error) {
    console.error(errorLine("Failed to stop the daemon service."));
  }
}
