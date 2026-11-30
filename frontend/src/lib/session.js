import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value || cookieStore.get("userId")?.value;

    if (!session) return null;

    let user = null;
    const numId = Number(session);
    if (!isNaN(numId) && numId > 0) {
      user = await prisma.user.findUnique({ where: { id: numId } });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          OR: [
            { firebaseUid: session },
            { email: session },
          ],
        },
      });
    }

    return user;
  } catch (err) {
    console.error("getSessionUser error:", err.message);
    return null;
  }
}
