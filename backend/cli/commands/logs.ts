import type { Log } from "../../types/logType";
import { color } from "../../utils/terminal";
import { apiFetch } from "../lib/api";
import { getApiUrl } from "../lib/config";
import { requireNumber, requireOneOf, requirePositiveInt } from "../lib/errors";
import { printLogList } from "../lib/render";

type LogsValues = {
  id?: string;
  status?: string;
  limit?: string;
  json?: boolean;
};

type LogsResponse = {
  logs: Log[];
  summary: { total: number; success: number; failure: number };
};

const STATUSES = ["success", "error"] as const;

/**
 * CLI command: logs
 * Lists execution logs for all tasks, or one task with --id.
 */
export async function logsCommand(values: LogsValues = {}) {
  const params = new URLSearchParams();

  if (values.status && values.status !== "all") {
    requireOneOf(values.status, STATUSES, "--status");
    params.set("status", values.status);
  }
  if (values.limit) {
    const limit = requirePositiveInt(
      values.limit,
      "--limit must be a positive whole number",
    );
    params.set("limit", String(limit));
  }
  if (!values.json) params.set("compact", "1");

  let endpoint = `${getApiUrl()}/api/logs`;
  if (values.id !== undefined) {
    const id = requireNumber(values.id, "--id must be a number");
    endpoint = `${endpoint}/${id}`;
  }

  const data = (await apiFetch(
    `${endpoint}${params.toString() ? `?${params}` : ""}`,
  )) as LogsResponse | Log[];

  if (values.json) {
    console.info(JSON.stringify(data, null, 2));
    return;
  }

  const logs = Array.isArray(data) ? data : data.logs || [];
  const summary = Array.isArray(data) ? null : data.summary;

  printLogList(logs);

  if (summary) {
    console.info(
      `${color.dim("Summary:")} ${summary.total} total · ${color.green(
        `${summary.success} succeeded`,
      )} · ${summary.failure > 0 ? color.red(`${summary.failure} failed`) : color.dim("0 failed")}`,
    );
  }
}
