export type LogContext = Readonly<
  Record<string, string | number | boolean | null>
>;

export interface Logger {
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext, error?: Error): void;
}
