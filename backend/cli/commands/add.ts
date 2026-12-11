import type { Task } from "../../types/taskType";
import { successLine } from "../../utils/terminal";
import { apiFetch } from "../lib/api";
import { getApiUrl } from "../lib/config";
import { fail, requireFlag } from "../lib/errors";
import { printTask } from "../lib/render";

type AddValues = {
  name?: string;
  cmd?: string;
  command?: string;
  schedule?: string;
  timeout?: string;
  retries?: string;
};

/**
 * CLI command: add
 * Schedules a new task by sending a request to the API.
 */
export async function addCommand(values: AddValues) {
  const command = values.cmd || values.command;

  requireFlag(values.name, "Missing --name");
  requireFlag(command, "Missing --cmd");
  requireFlag(values.schedule, "Missing --schedule");

  let timeoutMs: number | undefined;
  if (values.timeout !== undefined) {
    const seconds = Number(values.timeout);
    if (!Number.isFinite(seconds) || seconds < 0) {
      fail("--timeout must be zero or a positive number of seconds");
    }
    timeoutMs = Math.round(seconds * 1000);
  }

  const maxRetries = values.retries !== undefined ? Number(values.retries) : 0;

  if (!Number.isInteger(maxRetries) || maxRetries < 0 || maxRetries > 10) {
    fail("--retries must be a whole number between 0 and 10");
  }

  const data = await apiFetch(`${getApiUrl()}/api/tasks`, {
    method: "POST",
    body: JSON.stringify({
      name: values.name,
      command,
      schedule: values.schedule,
      ...(timeoutMs !== undefined ? { timeoutMs } : {}),
      maxRetries,
    }),
  });

  console.info(`${successLine("Task scheduled.")}\n`);
  if (data?.task) printTask(data.task as Task);
}
