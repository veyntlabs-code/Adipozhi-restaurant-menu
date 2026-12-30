import { NextResponse } from "next/server";
import { ReadOnlyStorageError } from "@/lib/localDb";

/** Formats API error responses cleanly, surfacing read-only filesystem causes instead of generic 500s. */
export function apiErrorResponse(
  error: unknown,
  context: string,
  fallback = "Internal server error"
) {
  console.error(`${context}:`, error);
  if (error instanceof ReadOnlyStorageError) {
    return NextResponse.json({ success: false, error: error.message }, { status: 503 });
  }
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
    return NextResponse.json(
      {
        success: false,
        error:
          "Read-only filesystem: file writes are blocked in this serverless deployment. Use an image URL or connect Vercel KV / Upstash Redis.",
      },
      { status: 503 }
    );
  }
  return NextResponse.json({ success: false, error: fallback }, { status: 500 });
}
