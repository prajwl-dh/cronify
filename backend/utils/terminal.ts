/**
 * Shared terminal styling for everything Cronify prints.
 *
 * Colour follows the usual conventions: NO_COLOR (no-color.org) turns it
 * off, FORCE_COLOR overrides detection, TERM=dumb disables it, and it is
 * only enabled when stdout is a terminal so piped output stays clean.
 */

function env(name: string) {
  return process.env[name];
}

export const useColor = (() => {
  const noColor = env("NO_COLOR");
  if (noColor) return false;

  const force = env("FORCE_COLOR");
  if (force !== undefined) {
    return force !== "0" && force.toLowerCase() !== "false";
  }

  if (env("TERM") === "dumb") return false;
  return Boolean(process.stdout.isTTY);
})();

const style =
  (open: string) =>
  (text: string): string =>
    useColor ? `${open}${text}\x1b[0m` : text;

export const color = {
  dim: style("\x1b[2m"),
  bold: style("\x1b[1m"),
  green: style("\x1b[32m"),
  red: style("\x1b[31m"),
  yellow: style("\x1b[33m"),
  cyan: style("\x1b[36m"),
  blue: style("\x1b[34m"),
  magenta: style("\x1b[35m"),
};

/** One consistent set of status symbols across all commands. */
export const symbol = {
  success: "✔",
  error: "✖",
  warning: "▲",
  info: "•",
};

export const successLine = (text: string) =>
  color.green(`${symbol.success} ${text}`);

export const errorLine = (text: string) => color.red(`${symbol.error} ${text}`);

export const warningLine = (text: string) =>
  color.yellow(`${symbol.warning} ${text}`);
