export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'ApiError';
    this.retryable = statusCode >= 500 || statusCode === 0;
  }
}
