import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { uploadImageFile } from "@/lib/storage";
import { logEvent } from "@/lib/logger";

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = (formData.get("folder") as string) || "products";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const allowedFolders = new Set(["products", "banners", "categories"]);
    const safeFolder = allowedFolders.has(folder)
      ? (folder as "products" | "banners" | "categories")
      : "products";

    const result = await uploadImageFile(file, safeFolder);
    return NextResponse.json(result);
  } catch (error) {
    logEvent("error", {
      context: "AdminUpload",
      message: "Image upload failed",
      error,
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 400 }
    );
  }
}
