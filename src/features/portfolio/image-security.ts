import "server-only";
import { createGitHubClient } from "@/lib/github/client";

export const PROJECT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 10_000;
const MAX_REDIRECT_HOPS = 2;

export const ALLOWED_GITHUB_IMAGE_HOSTS = new Set([
  "github.com",
  "raw.githubusercontent.com",
  "opengraph.githubassets.com",
  "user-images.githubusercontent.com",
]);

export interface DetectedImageFormat {
  ext: "png" | "jpg" | "webp";
  mime: "image/png" | "image/jpeg" | "image/webp";
}

export interface DownloadedProjectImage {
  bytes: Uint8Array;
  format: DetectedImageFormat;
}

export function isAllowedGitHubImageUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_GITHUB_IMAGE_HOSTS.has(host)) {
      return null;
    }
    if (parsed.pathname.toLowerCase().endsWith(".svg")) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function detectRasterImageFormat(bytes: Uint8Array): DetectedImageFormat | null {
  if (bytes.length < 12) {
    return null;
  }

  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ext: "png", mime: "image/png" };
  }

  // JPEG magic bytes: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }

  // WebP magic bytes: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: "webp", mime: "image/webp" };
  }

  return null;
}

async function readResponseWithSizeLimit(response: Response): Promise<Uint8Array> {
  const declaredLen = Number(response.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLen) && declaredLen > PROJECT_IMAGE_MAX_BYTES) {
    throw new Error("حجم الصورة يتجاوز الحد الأقصى المسموح به (5 ميجابايت).");
  }

  if (!response.body) {
    const buffer = new Uint8Array(await response.arrayBuffer());
    if (buffer.byteLength === 0 || buffer.byteLength > PROJECT_IMAGE_MAX_BYTES) {
      throw new Error("حجم الصورة غير صالح أو يتجاوز 5 ميجابايت.");
    }
    return buffer;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    totalBytes += value.byteLength;
    if (totalBytes > PROJECT_IMAGE_MAX_BYTES) {
      await reader.cancel();
      throw new Error("حجم الصورة يتجاوز الحد الأقصى المسموح به (5 ميجابايت).");
    }
    chunks.push(value);
  }

  if (totalBytes === 0) {
    throw new Error("الملف فارغ.");
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

export async function downloadAllowedGitHubImage(
  rawUrl: string
): Promise<DownloadedProjectImage> {
  let currentUrl = isAllowedGitHubImageUrl(rawUrl);
  if (!currentUrl) {
    throw new Error("مصدر الصورة غير مسموح به.");
  }

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    const response = await fetch(currentUrl.toString(), {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
      headers: {
        Accept: "image/png,image/jpeg,image/webp",
        "User-Agent": "SuperStudioEG-CMS/1.0",
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === MAX_REDIRECT_HOPS) {
        throw new Error("تم رفض التحويل الخارجي للصورة.");
      }
      const nextUrl = isAllowedGitHubImageUrl(new URL(location, currentUrl).toString());
      if (!nextUrl) {
        throw new Error("تم حظر التحويل إلى نطاق غير مسموح به.");
      }
      currentUrl = nextUrl;
      continue;
    }

    if (!response.ok) {
      throw new Error("تعذر تحميل الصورة من GitHub.");
    }

    const bytes = await readResponseWithSizeLimit(response);
    const format = detectRasterImageFormat(bytes);
    if (!format) {
      throw new Error("نوع الملف غير مدعوم. مسموح فقط بـ PNG وJPEG وWebP.");
    }

    return { bytes, format };
  }

  throw new Error("تعذر تحميل الصورة.");
}

export async function downloadPrivateGitHubRepoImage(
  repoFullName: string,
  repoFilePath: string
): Promise<DownloadedProjectImage> {
  const [owner, repo] = repoFullName.split("/");
  if (!owner || !repo) {
    throw new Error("اسم المستودع غير صالح.");
  }

  const normalizedPath = repoFilePath.replace(/^\/+/, "");
  if (
    !normalizedPath ||
    normalizedPath.includes("..") ||
    normalizedPath.toLowerCase().endsWith(".svg")
  ) {
    throw new Error("مسار الملف داخل المستودع غير صالح.");
  }

  const octokit = createGitHubClient();
  const response = await octokit.rest.repos.getContent({
    owner,
    repo,
    path: normalizedPath,
    mediaType: { format: "raw" },
    request: { timeout: DOWNLOAD_TIMEOUT_MS },
  });

  let bytes: Uint8Array;
  if (response.data instanceof ArrayBuffer) {
    bytes = new Uint8Array(response.data);
  } else if (ArrayBuffer.isView(response.data)) {
    bytes = new Uint8Array(
      response.data.buffer,
      response.data.byteOffset,
      response.data.byteLength
    );
  } else if (typeof response.data === "string") {
    bytes = new Uint8Array(Buffer.from(response.data, "binary"));
  } else if (
    typeof response.data === "object" &&
    response.data !== null &&
    "content" in response.data &&
    typeof response.data.content === "string"
  ) {
    bytes = new Uint8Array(Buffer.from(response.data.content, "base64"));
  } else {
    throw new Error("تعذر قراءة بيانات الصورة من GitHub.");
  }

  if (bytes.byteLength === 0 || bytes.byteLength > PROJECT_IMAGE_MAX_BYTES) {
    throw new Error("حجم الصورة يتجاوز الحد الأقصى المسموح به (5 ميجابايت).");
  }

  const format = detectRasterImageFormat(bytes);
  if (!format) {
    throw new Error("نوع الملف غير مدعوم. مسموح فقط بـ PNG وJPEG وWebP.");
  }

  return { bytes, format };
}
