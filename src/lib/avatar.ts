import { createClient } from "@/lib/supabase/client";

const SIZE = 400;
const QUALITY = 0.8;

// Resize in the browser before upload, same idea as app/src/lib/avatar.tsx
// (which shrinks on-device) and admin/src/lib/upload-cover-image.ts (which
// does the same resize-in-canvas trick for the web).
async function resize(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the image.");

  // Cover-crop to a square, same as the app's aspect:[1,1] editor
  const scale = Math.max(SIZE / bitmap.width, SIZE / bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  ctx.drawImage(bitmap, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not process the image."))), "image/jpeg", QUALITY)
  );
}

export async function uploadAvatar(userId: string, file: File): Promise<{ url?: string; error?: string }> {
  if (!file.type.startsWith("image/")) return { error: "Please choose an image file." };

  let blob: Blob;
  try {
    blob = await resize(file);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not process the image." };
  }

  const supabase = createClient();
  const path = `${userId}/avatar-${Date.now()}.jpg`;

  const { error: uploadError } = await supabase.storage.from("avatars").upload(path, blob, {
    contentType: "image/jpeg",
    upsert: true,
  });
  if (uploadError) return { error: uploadError.message };

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  const url = data.publicUrl;

  const { error: saveError } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", userId);
  if (saveError) return { error: saveError.message };

  const { data: files } = await supabase.storage.from("avatars").list(userId);
  const old = (files ?? []).map((f) => `${userId}/${f.name}`).filter((p) => p !== path);
  if (old.length) await supabase.storage.from("avatars").remove(old);

  return { url };
}

export async function removeAvatar(userId: string): Promise<{ error?: string }> {
  const supabase = createClient();
  const { data: files } = await supabase.storage.from("avatars").list(userId);
  const paths = (files ?? []).map((f) => `${userId}/${f.name}`);
  if (paths.length) await supabase.storage.from("avatars").remove(paths);

  const { error } = await supabase.from("profiles").update({ avatar_url: null }).eq("id", userId);
  return error ? { error: error.message } : {};
}
