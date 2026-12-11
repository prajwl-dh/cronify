import { requireFlag, requireNumber } from "../lib/errors";
import { logsCommand } from "./logs";

/**
 * CLI command: log
 * Shows execution logs for a specific task by id (alias for logs --id).
 */
export async function logCommand(values: { id?: string }) {
  requireFlag(values.id, "Missing --id");
  const id = requireNumber(values.id, "--id must be a number");
  return logsCommand({ id: String(id) });
}
