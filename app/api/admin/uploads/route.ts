import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { MAX_UPLOAD_BYTES, saveUpload } from "@/lib/uploads";

export async function POST(request: Request) {
  if (!(await getCurrentAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const tooLarge = NextResponse.json(
    { error: "That photo is over 15 MB. Please choose a smaller one." },
    { status: 413 }
  );
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES) return tooLarge;
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX_UPLOAD_BYTES) return tooLarge;

  const url = await saveUpload(bytes);
  if (!url) {
    return NextResponse.json({ error: "Please choose a JPEG, PNG or WebP photo." }, { status: 415 });
  }
  return NextResponse.json({ url });
}
