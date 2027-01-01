"use client";

export class AdminApiError extends Error {
  status: number;
  conflict?: boolean;
  requiresReassignment?: boolean;
  usage?: { entityType: string; entityId: string; label: string; field: string }[];
  retryAfter?: string | null;

  constructor(
    message: string,
    status: number,
    extra?: {
      conflict?: boolean;
      requiresReassignment?: boolean;
      usage?: { entityType: string; entityId: string; label: string; field: string }[];
      retryAfter?: string | null;
    }
  ) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.conflict = extra?.conflict;
    this.requiresReassignment = extra?.requiresReassignment;
    this.usage = extra?.usage;
    this.retryAfter = extra?.retryAfter;
  }
}

let cachedCsrfToken: string | null = null;

export function setAdminCsrfToken(token: string | null) {
  cachedCsrfToken = token;
}

export async function ensureCsrfToken(forceRefresh = false): Promise<string> {
  if (cachedCsrfToken && !forceRefresh) return cachedCsrfToken;
  const res = await fetch("/api/admin/auth/csrf", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!res.ok) {
    throw new AdminApiError("Could not obtain security token. Please reload.", res.status);
  }
  const data = (await res.json()) as { csrfToken: string };
  cachedCsrfToken = data.csrfToken;
  return data.csrfToken;
}

export async function adminFetch<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const isMutation = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";

  const headers = new Headers(options.headers);
  if (isMutation) {
    const token = await ensureCsrfToken();
    headers.set("X-CSRF-Token", token);
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  const res = await fetch(url, {
    ...options,
    method,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  });

  if (res.status === 401 && !url.includes("/api/admin/auth/login")) {
    if (typeof window !== "undefined") {
      window.location.href = "/admin";
    }
    throw new AdminApiError("Your session has expired. Please sign in again.", 401);
  }

  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? ((await res.json()) as Record<string, unknown>) : null;

  if (!res.ok) {
    const message =
      (typeof payload?.error === "string" && payload.error) ||
      `Request failed (${res.status}). Please try again.`;
    throw new AdminApiError(message, res.status, {
      conflict: Boolean(payload?.conflict),
      requiresReassignment: Boolean(payload?.requiresReassignment),
      usage: Array.isArray(payload?.usage)
        ? (payload.usage as AdminApiError["usage"])
        : undefined,
      retryAfter: res.headers.get("Retry-After"),
    });
  }

  return payload as T;
}

export async function adminUploadMedia(
  file: File,
  expectedKind: "image" | "audio" | "video",
  altText?: string,
  onProgress?: (percent: number) => void
): Promise<{
  item: {
    id: string;
    url: string;
    kind: "image" | "audio" | "video";
    mimeType: string;
    sizeBytes: number;
    width: number | null;
    height: number | null;
    altText: string;
    originalFilename: string;
    storageProvider: "static_public" | "vercel_blob" | "local_disk";
  };
}> {
  const token = await ensureCsrfToken();

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media/upload");
    xhr.setRequestHeader("X-CSRF-Token", token);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
    }

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(
            new AdminApiError(
              data.error || `Upload failed (${xhr.status}).`,
              xhr.status
            )
          );
        }
      } catch {
        reject(new AdminApiError(`Upload failed (${xhr.status}).`, xhr.status));
      }
    };

    xhr.onerror = () => {
      reject(new AdminApiError("Network error while uploading. Please try again.", 0));
    };

    const formData = new FormData();
    formData.append("file", file);
    formData.append("expectedKind", expectedKind);
    if (altText !== undefined) formData.append("altText", altText);
    xhr.send(formData);
  });
}
