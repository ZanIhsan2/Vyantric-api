'use strict';

class AppError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.errors = errors; // [{ field?, message }]
  }
}
class BadRequest extends AppError { constructor(m = 'Bad request.', e = []) { super(400, m, e); } }
class Unauthorized extends AppError { constructor(m = 'Unauthorized.', e = []) { super(401, m, e); } }
class NotFound extends AppError { constructor(m = 'Resource not found.', e = []) { super(404, m, e); } }
class PayloadTooLarge extends AppError { constructor(m = 'Payload too large.') { super(413, m); } }
class UnsupportedMediaType extends AppError { constructor(m = 'Content-Type must be application/json.') { super(415, m); } }
class ValidationError extends AppError { constructor(errors, m = 'Validation failed.') { super(422, m, errors); } }
class TooManyRequests extends AppError { constructor(m = 'Too many requests. Please try again later.') { super(429, m); } }

module.exports = { AppError, BadRequest, Unauthorized, NotFound, PayloadTooLarge, UnsupportedMediaType, ValidationError, TooManyRequests };
