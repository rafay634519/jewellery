import { put, del } from "@vercel/blob";
import { v2 as cloudinary } from "cloudinary";
import { logEvent } from "@/lib/logger";

export interface UploadResult {
  url: string;
  provider: "vercel_blob" | "cloudinary";
  publicId?: string;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageUpload(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Only JPEG, PNG, WebP, and AVIF images are permitted.",
    };
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image size must be between 1 byte and 5 MB.",
    };
  }
  return { valid: true };
}

function getStorageProvider(): "vercel_blob" | "cloudinary" {
  const configured = (process.env.STORAGE_PROVIDER || "vercel_blob").toLowerCase();
  if (configured === "cloudinary") {
    return "cloudinary";
  }
  return "vercel_blob";
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-");
}

export async function uploadImageFile(
  file: File,
  folder: "products" | "banners" | "payment-proofs" | "categories"
): Promise<UploadResult> {
  const validation = validateImageUpload(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const provider = getStorageProvider();
  const safeName = `${Date.now()}-${sanitizeFilename(file.name || "image.jpg")}`;

  if (provider === "cloudinary") {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error(
        "Cloudinary is selected as STORAGE_PROVIDER, but CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET are missing."
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const baseFolder = process.env.CLOUDINARY_UPLOAD_FOLDER || "al-aisha-jewellers";

    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `${baseFolder}/${folder}`,
            resource_type: "image",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          },
          (err, res) => {
            if (err || !res) {
              reject(err || new Error("Cloudinary upload failed"));
              return;
            }
            resolve({ secure_url: res.secure_url, public_id: res.public_id });
          }
        );
        stream.end(buffer);
      }
    );

    return {
      url: result.secure_url,
      provider: "cloudinary",
      publicId: result.public_id,
    };
  }

  // Default: Vercel Blob
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "Vercel Blob is selected as STORAGE_PROVIDER, but BLOB_READ_WRITE_TOKEN is not configured."
    );
  }

  const blob = await put(`${folder}/${safeName}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
  });

  return {
    url: blob.url,
    provider: "vercel_blob",
  };
}

export async function deleteImageByUrl(url: string): Promise<void> {
  try {
    if (url.includes("blob.vercel-storage.com") && process.env.BLOB_READ_WRITE_TOKEN) {
      await del(url);
    }
  } catch (err) {
    logEvent("warn", {
      context: "Storage",
      message: "Non-fatal error while deleting remote blob image",
      meta: { url },
      error: err,
    });
  }
}
