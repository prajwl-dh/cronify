import { successLine } from "../../utils/terminal";
import { apiFetch } from "../lib/api";
import { getApiUrl } from "../lib/config";
import { requireFlag, requireNumber } from "../lib/errors";

/**
 * CLI command: delete
 * Deletes a scheduled task by ID via the API.
 */
export async function deleteCommand(values: { id?: string }) {
  requireFlag(values.id, "Missing --id");
  const id = requireNumber(values.id, "--id must be a number");

  const data = await apiFetch(`${getApiUrl()}/api/tasks/${id}`, {
    method: "DELETE",
  });

  console.info(successLine(`Task ${data.deletedId ?? id} deleted.`));
}
