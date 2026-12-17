export class ApiResponse {
  constructor(
    statusCode,
    data = null,
    message = "Success",
    meta = undefined
  ) {
    this.statusCode = statusCode;

    this.success =
      statusCode >= 200 &&
      statusCode < 300;

    this.message = message;

    this.data = data;

    if (meta !== undefined) {
      this.meta = meta;
    }
  }
}

export default ApiResponse;