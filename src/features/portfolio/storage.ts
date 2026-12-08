import "server-only";
import { randomUUID } from "node:crypto";
import type { DownloadedProjectImage } from "@/features/portfolio/image-security";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const PROJECT_IMAGES_BUCKET = "project-images";

export interface StoredProjectCover {
  coverPath: string;
  coverUrl: string;
}

export async function uploadProjectCoverToStorage(
  image: DownloadedProjectImage
): Promise<StoredProjectCover> {
  const supabase = await createSupabaseServerClient();
  const coverPath = `covers/${randomUUID()}.${image.format.ext}`;

  const { error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .upload(coverPath, image.bytes, {
      contentType: image.format.mime,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    console.error("Failed to upload project cover to Supabase Storage", {
      message: error.message,
    });
    throw new Error("تعذر رفع الصورة إلى مساحة التخزين.");
  }

  const { data } = supabase.storage.from(PROJECT_IMAGES_BUCKET).getPublicUrl(coverPath);

  return {
    coverPath,
    coverUrl: data.publicUrl,
  };
}

export async function deleteProjectCoverFromStorage(
  coverPath: string | null | undefined
): Promise<void> {
  if (!coverPath) return;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .remove([coverPath]);

  if (error) {
    console.warn("Failed to remove old project cover from Storage", {
      message: error.message,
    });
  }
}
