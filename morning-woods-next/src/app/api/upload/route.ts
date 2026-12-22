import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/supabase/auth-server";
import { uploadImageToImgBB } from "@/lib/images/imgbb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/upload
 * Upload one dashboard image to ImgBB. The browser gets back the hosted image URL only.
 * The ImgBB API key stays on the server.
 */
export async function POST(request: Request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Send the image as form data." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file to upload." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const nameField = form.get("name");
    const result = await uploadImageToImgBB({
      buffer,
      mimeType: file.type,
      name: typeof nameField === "string" && nameField.trim() ? nameField.trim() : file.name
    });
    const url = result.displayUrl || result.url;
    return NextResponse.json({ url, displayUrl: url, id: result.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image upload failed.";
    console.error("Dashboard image upload failed.", message);
    const status = /not configured/i.test(message)
      ? 503
      : /choose a jpg|5 MB|empty/i.test(message)
        ? 400
        : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
