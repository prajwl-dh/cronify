import type { Task } from "../../types/taskType";
import { apiFetch } from "../lib/api";
import { getApiUrl } from "../lib/config";
import { requireOneOf, requirePositiveInt } from "../lib/errors";
import { printTaskList } from "../lib/render";

type ListValues = {
  json?: boolean;
  status?: string;
  search?: string;
  limit?: string;
};

const STATUSES = ["inactive", "active", "paused", "obsolete"] as const;

/**
 * CLI command: list
 * Fetches and displays scheduled tasks. Use --json for raw output.
 */
export async function listCommand(values: ListValues = {}) {
  const params = new URLSearchParams();

  if (values.status && values.status !== "all") {
    requireOneOf(values.status, STATUSES, "--status");
    params.set("status", values.status);
  }
  if (values.search) params.set("search", values.search);
  if (values.limit) {
    const limit = requirePositiveInt(
      values.limit,
      "--limit must be a positive whole number",
    );
    params.set("page", "1");
    params.set("limit", String(limit));
  }

  const query = params.toString();
  const data = await apiFetch(
    `${getApiUrl()}/api/tasks${query ? `?${query}` : ""}`,
  );

  if (values.json) {
    console.info(JSON.stringify(data, null, 2));
    return;
  }

  const tasks: Task[] = Array.isArray(data)
    ? (data as Task[])
    : data.tasks || [];

  const filtered = Boolean(values.status || values.search || values.limit);
  printTaskList(tasks, filtered ? "No tasks match those filters." : undefined);
}
