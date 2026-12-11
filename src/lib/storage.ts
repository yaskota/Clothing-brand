import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const cloudinaryEnabled = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Saves an uploaded image and returns its public URL. */
export async function saveImage(file: File, folder: "products" | "designs"): Promise<string> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) throw new Error("Only PNG, JPG or WEBP images are allowed");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image must be 5 MB or smaller");
  const bytes = Buffer.from(await file.arrayBuffer());

  if (cloudinaryEnabled()) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const params = `folder=just-a/${folder}&timestamp=${timestamp}`;
    const signature = crypto.createHash("sha1").update(params + process.env.CLOUDINARY_API_SECRET).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: file.type }));
    form.append("folder", `just-a/${folder}`);
    form.append("timestamp", timestamp);
    form.append("api_key", process.env.CLOUDINARY_API_KEY!);
    form.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Image upload failed");
    return ((await res.json()) as { secure_url: string }).secure_url;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${folder}-${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/api/files/${name}`;
}
