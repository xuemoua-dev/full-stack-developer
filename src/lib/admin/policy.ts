/**
 * Security values for the admin page, from the TechSole Auth Standard. The
 * server and the browser both read them from here.
 */
export const securityPolicy = {
  /** Wrong passwords before the account locks. */
  maxAttempts: 5,
  lockMinutes: 15,
  /** Shows how many tries are left from this wrong password on. */
  showAttemptsFrom: 3,
  /** Logs out after this long without activity. */
  idleMinutes: 10,
  /** The warning opens this long before the idle logout. */
  idleWarningSeconds: 60,
  /** Longest life of one login, with or without activity. */
  sessionDays: 30,
} as const;
