const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "glb",
  "gltf",
  "dxf",
  "dwg",
  "csv",
  "xlsx",
  "docx",
]);

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MiB

/** Validates that a link or file reference uses http(s) or a safe single-slash relative path. */
export function isSafeHttpOrRelativeUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length > 500) return false;
  if (value.startsWith("/") && !value.startsWith("//")) {
    return !/[\r\n\0]/.test(value);
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Strips path traversal and unsafe filesystem characters from an uploaded filename. */
export function sanitizeFileName(name: string): string {
  const base = name.replace(/\\/g, "/").split("/").pop() || "upload";
  return base
    .replace(/\0/g, "")
    .replace(/\.\.+/g, ".")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 120);
}

export function validateUploadMetadata(input: {
  fileName: string;
  sizeBytes: number;
}): { valid: boolean; safeName: string; reason?: string } {
  const safeName = sanitizeFileName(input.fileName);
  const ext = safeName.includes(".") ? safeName.split(".").pop()?.toLowerCase() || "" : "";

  if (!ext || !ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return { valid: false, safeName, reason: `Unsupported file extension ".${ext || "none"}".` };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0 || input.sizeBytes > MAX_UPLOAD_BYTES) {
    return { valid: false, safeName, reason: "File size must be between 1 byte and 25 MiB." };
  }
  return { valid: true, safeName };
}

export function logStructured(
  level: "info" | "warn" | "error",
  event: string,
  meta: Record<string, unknown> = {}
): void {
  const payload = {
    ts: new Date().toISOString(),
    level,
    event,
    ...meta,
  };
  const line = JSON.stringify(payload);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.info(line);
}

/** Safe JSON request parser that turns malformed JSON into null instead of throwing unhandled 500s. */
export async function readSafeJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/** Hook ready for Sentry / external APM when SENTRY_DSN is configured in production. */
export function captureException(err: unknown, context: Record<string, unknown> = {}): void {
  const message = err instanceof Error ? err.message : String(err);
  logStructured("error", "UNHANDLED_EXCEPTION", {
    message,
    sentryEnabled: Boolean(process.env.SENTRY_DSN),
    ...context,
  });
}

