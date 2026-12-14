export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { v2 as cloudinary } from "cloudinary";
import { getSessionUser } from "@/lib/session";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  api_key: process.env.CLOUDINARY_API_KEY || "",
  api_secret: process.env.CLOUDINARY_API_SECRET || "",
});

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/jpg"];
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

async function uploadImageSafe(buffer, mimeType, folder) {
  const hasCloudinaryCreds =
    Boolean(process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
    Boolean(process.env.CLOUDINARY_API_KEY) &&
    Boolean(process.env.CLOUDINARY_API_SECRET);

  if (hasCloudinaryCreds) {
    try {
      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            { folder, resource_type: "image" },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          )
          .end(buffer);
      });
      if (uploadResult?.secure_url) {
        return uploadResult.secure_url;
      }
    } catch (cloudErr) {
      console.warn("Cloudinary upload failed, falling back to Data URI:", cloudErr?.message || cloudErr);
    }
  }

  // Fallback aman: simpan sebagai Data URI (terkompresi dari sisi klien agar cepat & bekerja di Vercel/Local tanpa butuh Cloudinary aktif)
  const safeMime = ALLOWED_MIME_TYPES.includes(mimeType.toLowerCase()) ? mimeType : "image/jpeg";
  return `data:${safeMime};base64,${buffer.toString("base64")}`;
}

/* =========================
   GET FANWORKS
========================= */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter");

    if (filter === "liked") {
      const user = await getSessionUser();
      if (!user) {
        return NextResponse.json(
          { success: false, message: "Unauthorized" },
          { status: 401 }
        );
      }

      const likedFanworks = await prisma.fanwork.findMany({
        where: {
          isPublished: true,
          likes: { some: { userId: user.id } },
        },
        include: {
          user: { select: { id: true, name: true } },
          _count: { select: { likes: true, comments: true } },
          comments: {
            include: { user: { select: { id: true, name: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ success: true, data: likedFanworks });
    }

    const fanworks = await prisma.fanwork.findMany({
      where: { isPublished: true },
      include: {
        user: { select: { id: true, name: true } },
        _count: { select: { likes: true, comments: true } },
        comments: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: fanworks });
  } catch (error) {
    console.error("GET FANWORK ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil fanwork" },
      { status: 500 }
    );
  }
}

/* =========================
   POST FANWORK (UPLOAD)
========================= */
export async function POST(req) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Sesi login tidak ditemukan. Silakan login kembali." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const title = formData.get("title");
    const description = formData.get("description");
    const image = formData.get("image");

    if (!title || !description || !(image instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Data tidak lengkap. Judul, deskripsi, dan gambar wajib diisi." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(image.type.toLowerCase())) {
      return NextResponse.json(
        { success: false, message: "Format gambar tidak didukung. Harap unggah format JPG, PNG, GIF, atau WEBP." },
        { status: 400 }
      );
    }

    if (image.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Ukuran file melebihi batas maksimal 20MB" },
        { status: 400 }
      );
    }

    const cleanTitle = String(title).trim().slice(0, 150);
    const cleanDesc = String(description).trim().slice(0, 1500);

    const buffer = Buffer.from(await image.arrayBuffer());
    const finalImageUrl = await uploadImageSafe(buffer, image.type, "fanworks");

    const fanwork = await prisma.fanwork.create({
      data: {
        title: cleanTitle,
        description: cleanDesc,
        imageUrl: finalImageUrl,
        imageSize: image.size,
        imageType: image.type,
        isPublished: true,
        status: "PUBLISHED",
        userId: user.id,
      },
      include: {
        user: { select: { id: true, name: true } },
        _count: { select: { likes: true, comments: true } },
        comments: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ success: true, data: fanwork }, { status: 201 });
  } catch (error) {
    console.error("POST FANWORK ERROR:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal mengunggah fanwork" },
      { status: 500 }
    );
  }
}

/* =========================
   PUT FANWORK (UPDATE)
========================= */
export async function PUT(req) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const fanworkId = Number(searchParams.get("id"));

    if (!fanworkId || isNaN(fanworkId)) {
      return NextResponse.json(
        { success: false, message: "ID tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.fanwork.findUnique({
      where: { id: fanworkId },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Fanwork tidak ditemukan" },
        { status: 404 }
      );
    }

    if (existing.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: "Bukan pemilik fanwork ini" },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const title = formData.get("title");
    const description = formData.get("description");
    const image = formData.get("image");

    const cleanTitle = title ? String(title).trim().slice(0, 150) : existing.title;
    const cleanDesc = description ? String(description).trim().slice(0, 1500) : existing.description;

    let imageUrl = existing.imageUrl;
    let imageSize = existing.imageSize;
    let imageType = existing.imageType;

    if (image && image instanceof File && image.size > 0) {
      if (!ALLOWED_MIME_TYPES.includes(image.type.toLowerCase())) {
        return NextResponse.json(
          { success: false, message: "Format gambar tidak didukung." },
          { status: 400 }
        );
      }
      if (image.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { success: false, message: "Ukuran file maksimal 20MB." },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await image.arrayBuffer());
      imageUrl = await uploadImageSafe(buffer, image.type, "fanworks");
      imageSize = image.size;
      imageType = image.type;
    }

    const updated = await prisma.fanwork.update({
      where: { id: fanworkId },
      data: {
        title: cleanTitle,
        description: cleanDesc,
        imageUrl,
        imageSize,
        imageType,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PUT FANWORK ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal update fanwork" },
      { status: 500 }
    );
  }
}

/* =========================
   DELETE FANWORK
========================= */
export async function DELETE(req) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const fanworkId = Number(searchParams.get("id"));

    if (!fanworkId || isNaN(fanworkId)) {
      return NextResponse.json(
        { success: false, message: "ID tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.fanwork.findUnique({
      where: { id: fanworkId },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Fanwork tidak ditemukan" },
        { status: 404 }
      );
    }

    if (existing.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: "Bukan pemilik fanwork ini" },
        { status: 403 }
      );
    }

    await prisma.fanwork.delete({ where: { id: fanworkId } });

    return NextResponse.json({
      success: true,
      message: "Fanwork berhasil dihapus",
    });
  } catch (error) {
    console.error("DELETE FANWORK ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menghapus fanwork" },
      { status: 500 }
    );
  }
}
