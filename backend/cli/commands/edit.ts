import type { Task } from "../../types/taskType";
import { errorLine, successLine } from "../../utils/terminal";
import { apiFetch } from "../lib/api";
import { getApiUrl } from "../lib/config";
import { fail, requireFlag, requireNumber } from "../lib/errors";
import { printTask } from "../lib/render";

type EditValues = {
  id?: string;
  name?: string;
  cmd?: string;
  command?: string;
  schedule?: string;
  timeout?: string;
  retries?: string;
};

/**
 * CLI command: edit
 * Updates an existing task's name, command, schedule or execution limits.
 */
export async function editCommand(values: EditValues) {
  requireFlag(values.id, "Missing --id");
  const id = requireNumber(values.id, "--id must be a number");

  const payload: Record<string, unknown> = { id };
  const command = values.cmd || values.command;

  if (values.name) payload.name = values.name;
  if (command) payload.command = command;
  if (values.schedule) payload.schedule = values.schedule;

  if (values.timeout !== undefined) {
    const seconds = Number(values.timeout);
    if (!Number.isFinite(seconds) || seconds < 0) {
      fail("--timeout must be zero or a positive number of seconds");
    }
    payload.timeoutMs = Math.round(seconds * 1000);
  }

  if (values.retries !== undefined) {
    const retries = Number(values.retries);
    if (!Number.isInteger(retries) || retries < 0 || retries > 10) {
      fail("--retries must be a whole number between 0 and 10");
    }
    payload.maxRetries = retries;
  }

  if (Object.keys(payload).length === 1) {
    fail(
      "Nothing to update. Provide at least one of --name, --cmd, --schedule, --timeout or --retries.",
    );
  }

  try {
    const res = await apiFetch(`${getApiUrl()}/api/tasks/edit`, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    console.info(`${successLine(`Task ${id} updated.`)}\n`);
    if (res?.task) printTask(res.task as Task);
  } catch (err: any) {
    console.error(
      errorLine(`Failed to edit task ${id}: ${err.message || err}`),
    );
    process.exitCode = 1;
  }
}
