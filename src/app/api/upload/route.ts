import { handle, HttpError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { saveImage } from "@/lib/storage";

export const POST = handle(async (req: Request) => {
  if (!(await requireAdmin())) throw new HttpError("Not allowed", 403);
  const form = await req.formData();
  const file = form.get("file");
  const folder = form.get("folder") === "designs" ? "designs" : "products";
  if (!(file instanceof File)) throw new HttpError("No file uploaded");
  try {
    return ok({ url: await saveImage(file, folder) }, { status: 201 });
  } catch (e) {
    throw new HttpError(e instanceof Error ? e.message : "Upload failed");
  }
});
