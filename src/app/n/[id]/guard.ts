import "server-only";
import { notFound } from "next/navigation";
import { AccessDeniedError, NotFoundError } from "@/server/errors";

/**
 * Run a tenant-scoped loader. Non-members and missing resources both get a 404,
 * so the existence of private neighborhoods is not revealed.
 */
export async function orNotFound<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AccessDeniedError || e instanceof NotFoundError) notFound();
    throw e;
  }
}
