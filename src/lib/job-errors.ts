export class InvalidJobDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidJobDataError';
  }
}

export class JobNotFoundError extends Error {
  constructor() {
    super('The job no longer exists.');
    this.name = 'JobNotFoundError';
  }
}

export class JobWriteDeniedError extends Error {
  constructor() {
    super('You do not have permission to change this job.');
    this.name = 'JobWriteDeniedError';
  }
}

export function isRowLevelSecurityError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '42501'
  );
}
