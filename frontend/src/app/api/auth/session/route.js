export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { admin } from "@/lib/firebase-admin";

export async function POST(req) {
  try {
    const { token } = await req.json();
    if (!token) {
      return Response.json({ error: "Token required" }, { status: 400 });
    }

    // Verify Firebase ID Token
    const decoded = await admin.auth().verifyIdToken(token);
    const { email, name, picture, uid } = decoded;

    if (!email) {
      return Response.json({ error: "Invalid token: email not found" }, { status: 401 });
    }

    // Upsert user ke Prisma dengan auto-retry & handling username unik
    const upsertUser = async () => {
      const existingByEmail = await prisma.user.findUnique({ where: { email } });
      if (existingByEmail) {
        return prisma.user.update({
          where: { email },
          data: {
            firebaseUid: uid,
            name: name || existingByEmail.name,
            avatar: existingByEmail.avatar || picture || null,
          },
        });
      }

      // Pastikan username tidak bentrok dengan pengguna lain
      const baseUsername = (email.split("@")[0] || "user").replace(/[^a-zA-Z0-9_]/g, "");
      let candidateUsername = baseUsername || `user_${uid.slice(0, 6)}`;
      const existingUsername = await prisma.user.findUnique({
        where: { username: candidateUsername },
      });
      if (existingUsername) {
        candidateUsername = `${baseUsername}_${uid.slice(0, 5)}`;
      }

      return prisma.user.create({
        data: {
          firebaseUid: uid,
          email,
          name: name || baseUsername || "Sobat Bumi",
          username: candidateUsername,
          avatar: picture || null,
          password: "",
        },
      });
    };

    let user = null;
    try {
      user = await upsertUser();
    } catch (firstErr) {
      console.warn("Prisma upsert retry (Neon cold start?):", firstErr.message);
      await new Promise((r) => setTimeout(r, 1000));
      try {
        user = await upsertUser();
      } catch (retryErr) {
        console.error("Prisma upsert retry also failed:", retryErr.message);
        user = {
          id: uid,
          name: name || email.split("@")[0],
          email,
          avatar: picture || null,
        };
      }
    }

    const cookieStore = await cookies();
    const sessionVal = user?.id ? user.id.toString() : uid;

    cookieStore.set("session", sessionVal, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    cookieStore.set("userId", sessionVal, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return Response.json({
      message: "Login success",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("SESSION ERROR:", error);
    return Response.json(
      { error: error.message || "Gagal membuat sesi login" },
      { status: 500 }
    );
  }
}
