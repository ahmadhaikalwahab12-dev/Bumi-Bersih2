export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  api_key: process.env.CLOUDINARY_API_KEY || "",
  api_secret: process.env.CLOUDINARY_API_SECRET || "",
});

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/jpg"];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

export async function POST(req) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu untuk mengunggah berkas." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan atau format tidak valid" }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: "Format file tidak diizinkan. Hanya file JPG, PNG, WEBP, atau GIF yang diperbolehkan." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran file melebihi batas maksimal 20 MB" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    try {
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            { folder: "recycle-crafts", resource_type: "image" },
            (error, res) => {
              if (error) reject(error);
              else resolve(res);
            }
          )
          .end(buffer);
      });
      if (result?.secure_url) {
        return NextResponse.json({ url: result.secure_url });
      }
    } catch (cloudErr) {
      console.warn("Cloudinary craft upload failed, falling back to Data URI:", cloudErr?.message || cloudErr);
    }

    const safeMime = ALLOWED_MIME_TYPES.includes(file.type.toLowerCase()) ? file.type : "image/jpeg";
    const dataUrl = `data:${safeMime};base64,${buffer.toString("base64")}`;
    return NextResponse.json({ url: dataUrl });
  } catch (err) {
    console.error("UPLOAD CRAFT ERROR:", err);
    return NextResponse.json({ error: "Gagal memproses unggahan file" }, { status: 500 });
  }
}
