/** Thrown when the actor lacks the membership or role for a tenant resource. */
export class AccessDeniedError extends Error {
  constructor(message = "You do not have access to this neighborhood.") {
    super(message);
    this.name = "AccessDeniedError";
  }
}

/** Thrown when a tenant-scoped resource does not exist for this tenant. */
export class NotFoundError extends Error {
  constructor(message = "Not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}
