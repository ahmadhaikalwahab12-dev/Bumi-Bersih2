"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, ArrowLeft, Check, AlertCircle, Loader2, User } from "lucide-react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, updateProfile as updateFirebaseProfile } from "firebase/auth";

export default function ProfileEditForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const checkAndLoadProfile = async () => {
      let foundUser = false;

      // 1. Coba ambil dari session server (/api/user/me)
      try {
        const res = await fetch("/api/user/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted && data && data.email) {
            setUsername(data.username || data.name || data.email.split("@")[0] || "");
            setEmail(data.email || "");
            setProfileImage(data.avatar || null);
            setCurrentUser(data);
            foundUser = true;
          }
        }
      } catch (err) {
        console.warn("Server session not available:", err);
      }

      // 2. Jika server session belum ada, cek Firebase Client Auth
      if (!foundUser && auth) {
        onAuthStateChanged(auth, async (fbUser) => {
          if (!isMounted) return;
          if (fbUser) {
            setUsername(fbUser.displayName || fbUser.email?.split("@")[0] || "Sobat Bumi");
            setEmail(fbUser.email || "");
            setProfileImage(fbUser.photoURL || null);
            setCurrentUser(fbUser);

            // Auto-sync token ke session server di background
            try {
              const token = await fbUser.getIdToken();
              await fetch("/api/auth/session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token }),
                credentials: "include",
              });
            } catch (syncErr) {
              console.warn("Session token sync notice:", syncErr);
            }
          }
          setLoading(false);
        });
      } else {
        if (isMounted) setLoading(false);
      }
    };

    checkAndLoadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  /* HANDLE GANTI FOTO PROFIL */
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: "Ukuran foto maksimal 5 MB" });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result);
      setMessage({ type: "", text: "" });
    };
    reader.readAsDataURL(file);
  };

  /* SIMPAN PERUBAHAN PROFIL */
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!username.trim()) {
      setMessage({ type: "error", text: "Username tidak boleh kosong" });
      return;
    }

    setSaving(true);
    setMessage({ type: "", text: "" });

    let updatedSuccessfully = false;

    // 1. Update ke backend Prisma / API jika session aktif
    try {
      const res = await fetch("/api/user/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: username.trim(),
          avatar: profileImage || undefined,
        }),
      });

      if (res.ok) {
        updatedSuccessfully = true;
      }
    } catch (err) {
      console.warn("API profile update notice:", err);
    }

    // 2. Update ke Firebase Auth jika login dengan Firebase
    if (auth?.currentUser) {
      try {
        await updateFirebaseProfile(auth.currentUser, {
          displayName: username.trim(),
          ...(profileImage && typeof profileImage === "string" && profileImage.startsWith("http")
            ? { photoURL: profileImage }
            : {}),
        });
        updatedSuccessfully = true;
      } catch (fbErr) {
        console.warn("Firebase profile update notice:", fbErr);
      }
    }

    // 3. Simpan cadangan ke localStorage agar profil langsung update di seluruh page
    try {
      localStorage.setItem("bumi_bersih_username", username.trim());
      if (profileImage) {
        localStorage.setItem("bumi_bersih_avatar", profileImage);
      }
      updatedSuccessfully = true;
    } catch {}

    setSaving(false);

    if (updatedSuccessfully) {
      setMessage({ type: "success", text: "Profil berhasil diperbarui!" });
      setTimeout(() => {
        router.push("/profile");
      }, 1200);
    } else {
      setMessage({ type: "error", text: "Gagal menyimpan perubahan. Silakan coba lagi." });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="animate-spin text-[#66AC6E] mx-auto mb-3" size={40} />
          <p className="text-gray-500 text-sm font-medium">Memuat data profil...</p>
        </div>
      </div>
    );
  }

  // Jika tidak ada user sama sekali
  if (!currentUser && !email) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 pt-20">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-lg border border-gray-100 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <User size={30} />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Silakan Login Terlebih Dahulu</h2>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Anda harus masuk ke akun Bumi Bersih untuk dapat melihat dan mengedit profil.
          </p>
          <Link
            href="/sign-in"
            className="block w-full bg-[#66AC6E] hover:bg-green-700 text-white font-bold py-3 rounded-xl transition shadow-md text-sm"
          >
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  const isExternalImage = typeof profileImage === "string" && profileImage.startsWith("http");

  return (
    <div className="min-h-screen bg-slate-50 pt-24 sm:pt-28 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        
        {/* Tombol Kembali */}
        <div className="mb-6">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-[#66AC6E] transition"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Profil</span>
          </Link>
        </div>

        {/* Card Form Edit Profile */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 sm:p-10">
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-1">
              Edit <span className="text-[#66AC6E]">Profil</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Perbarui identitas dan foto akun Bumi Bersih kamu
            </p>
          </div>

          {/* Notifikasi Pesan */}
          {message.text && (
            <div
              className={`mb-6 p-4 rounded-2xl text-xs sm:text-sm flex items-center gap-2.5 ${
                message.type === "success"
                  ? "bg-green-50 text-[#2D5A27] border border-green-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {message.type === "success" ? <Check size={18} /> : <AlertCircle size={18} />}
              <span>{message.text}</span>
            </div>
          )}

          {/* FOTO PROFIL DENGAN TOMBOL UPLOAD */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#66AC6E]/30 bg-gray-100 shadow-md relative">
                {profileImage ? (
                  <Image
                    src={profileImage}
                    alt="Foto Profil"
                    fill
                    className="object-cover"
                    unoptimized={isExternalImage}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#66AC6E] text-white text-4xl font-bold">
                    {(username?.[0] || email?.[0] || "U").toUpperCase()}
                  </div>
                )}
              </div>

              {/* Tombol Kamera */}
              <label
                className="absolute bottom-1 right-1 bg-[#66AC6E] hover:bg-green-700 p-2.5 rounded-full border-3 border-white text-white cursor-pointer shadow-md transition hover:scale-105 active:scale-95"
                title="Ganti Foto Profil"
              >
                <Camera size={16} />
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>
            </div>
            <p className="text-[11px] text-gray-400 mt-2">
              Klik ikon kamera untuk mengganti foto
            </p>
          </div>

          {/* FORM ISIAN DATA */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan nama pengguna"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 outline-none focus:ring-2 focus:ring-[#66AC6E] focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
              />
              <p className="text-[10px] text-gray-400 mt-1 pl-1">
                Alamat email terdaftar tidak dapat diubah
              </p>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-1.5">
                Kata Sandi
              </label>
              <input
                type="password"
                value="••••••••••••"
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-400 cursor-not-allowed select-none"
              />
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <Link
                href="/profile"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition text-center"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:flex-1 bg-[#E3B214] hover:bg-yellow-400 disabled:opacity-50 text-gray-900 font-extrabold py-3 rounded-xl transition shadow-md active:scale-95 text-sm flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan</span>
                )}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
