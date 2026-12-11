import { errorLine } from "../../utils/terminal";

/**
 * Prints a consistent error line and exits with a failure code.
 * Used for invalid CLI input, where continuing makes no sense.
 */
export function fail(message: string): never {
  console.error(errorLine(message));
  process.exit(1);
}

/**
 * Ensures a required condition/flag is truthy.
 * If the condition fails, logs an error and exits the process.
 *
 * Used for enforcing required CLI/runtime preconditions.
 */
export function requireFlag(flag: any, message: string): asserts flag {
  if (!flag) fail(message);
}

/**
 * Validates that a value can be safely converted to a number.
 * Exits the process if the value is not a valid number.
 *
 * Returns the parsed numeric value if valid.
 */
export function requireNumber(value: any, message: string): number {
  const num = Number(value);

  if (!Number.isFinite(num)) fail(message);

  return num;
}

/**
 * Validates a positive whole number (counts, page sizes, ids).
 */
export function requireInteger(value: any, message: string): number {
  const num = Number(value);

  if (!Number.isInteger(num)) fail(message);

  return num;
}

/**
 * Validates a value against a fixed set of choices.
 */
export function requireOneOf<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  if (!(allowed as readonly string[]).includes(value)) {
    fail(`${label} must be one of: ${allowed.join(", ")} (got "${value}")`);
  }
  return value as T;
}

/**
 * Validates a whole number greater than zero.
 */
export function requirePositiveInt(value: any, message: string): number {
  const num = requireInteger(value, message);
  if (num <= 0) fail(message);
  return num;
}
