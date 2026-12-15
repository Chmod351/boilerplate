import type { Logger, LogContext } from "../application/ports/logger";
import {
  RUNTIME_ENVIRONMENT,
  type RuntimeEnvironment,
} from "../shared/constants/runtime-environment";

const LOG_LEVEL = {
  INFO: "info",
  WARN: "warn",
  ERROR: "error",
} as const;

type LogLevel = (typeof LOG_LEVEL)[keyof typeof LOG_LEVEL];

function serializeError(error: Error, includeStack: boolean): LogContext {
  return {
    name: error.name,
    message: error.message,
    ...(includeStack && error.stack !== undefined
      ? { stack: error.stack }
      : {}),
  };
}

export function createLogger(environment: RuntimeEnvironment): Logger {
  function write(
    level: LogLevel,
    message: string,
    context: LogContext = {},
    error?: Error,
  ): void {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      environment,
      message,
      ...context,
      ...(error === undefined
        ? {}
        : {
            error: serializeError(
              error,
              environment === RUNTIME_ENVIRONMENT.DEVELOPMENT,
            ),
          }),
    };
    const line = `${JSON.stringify(entry)}\n`;
    if (level === LOG_LEVEL.ERROR || level === LOG_LEVEL.WARN) {
      process.stderr.write(line);
      return;
    }
    process.stdout.write(line);
  }

  return {
    info: (message, context) => {
      write(LOG_LEVEL.INFO, message, context);
    },
    warn: (message, context) => {
      write(LOG_LEVEL.WARN, message, context);
    },
    error: (message, context, error) => {
      write(LOG_LEVEL.ERROR, message, context, error);
    },
  };
}
