"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, HelpCircle } from "lucide-react";
import { auth } from "@/lib/firebase";

import QuizCard from "@/app/components/QuizCard";
import UploadFanwork from "@/app/components/UploadFanwork";

export default function Fanwork() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const router = useRouter();

  const handleUploadClick = async () => {
    try {
      let res = await fetch("/api/auth/check", {
        credentials: "include",
        cache: "no-store",
      });

      // Jika cookie session belum sinkron padahal Firebase login aktif, sinkronkan dulu
      if (res.status !== 200 && auth?.currentUser) {
        try {
          const token = await auth.currentUser.getIdToken(true);
          const syncRes = await fetch("/api/auth/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
            credentials: "include",
          });
          if (syncRes.ok) {
            res = await fetch("/api/auth/check", {
              credentials: "include",
              cache: "no-store",
            });
          }
        } catch (syncErr) {
          console.warn("Firebase auto-sync gagal:", syncErr);
        }
      }

      if (res.status !== 200) {
        alert("Silakan login terlebih dahulu untuk mengunggah karya.");
        router.push("/sign-in");
        return;
      }

      setShowUploadModal(true);
    } catch {
      router.push("/sign-in");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* HERO SECTION */}
      <section id="fanwork" className="pt-28 pb-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-[#66AC6E] rounded-3xl shadow-xl p-8 md:p-12 text-white">
            <div className="flex justify-between items-start mb-6">
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">
                Fan<span className="text-[#E3B214]">work</span>
              </h1>
              <div className="flex items-end space-x-2">
                <span className="w-4 h-4 bg-white rounded-full"></span>
                <span className="w-4 h-4 bg-[#E3B214] rounded-full"></span>
              </div>
            </div>

            <p className="text-lg leading-relaxed mb-4">
              Hobi menggambar dan membuat kerajinan lainnya?
            </p>

            <p className="text-lg leading-relaxed mb-4">
              Ayo ekspresikan kreativitas serta dukunganmu terhadap website Bumi Bersih dengan membuat sebuah karya yang terinspirasi dari maskot kami,
              yaitu Fora dan Fana! Tunjukkan imajinasimu melalui gambar, ilustrasi, atau kerajinan unik lainnya,
              dan jadilah bagian dari gerakan untuk menjaga bumi tetap bersih dan lestari.
            </p>

            <p className="text-lg leading-relaxed font-bold mb-2">
              Apa Itu Fanwork Bumi Bersih?
            </p>

            <p className="text-lg leading-relaxed">
              Ruang pameran karya seni komunitas Bumi Bersih untuk berbagi ilustrasi, poster lingkungan, komik, atau kerajinan daur ulang bertema maskot Fora dan Fana guna menginspirasi masyarakat peduli kelestarian alam.
            </p>
          </div>
        </div>
      </section>

      {/* TENTANG HALAMAN FANWORK */}
      <section className="pb-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="border border-green-200 bg-green-50/40 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-8 h-8 rounded-xl bg-green-100 text-[#66AC6E] flex items-center justify-center font-bold">
                <HelpCircle size={18} />
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-[#66AC6E]">
                Panduan Komunitas <span className="text-[#E3B214]">Fanwork</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">1. Apa yang Bisa Diunggah?</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Ilustrasi digital, lukisan, poster kampanye lingkungan, komik edukasi, atau foto kerajinan bertema maskot Fora & Fana.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 text-xs font-semibold text-[#66AC6E]">
                  Format: JPG, PNG, WEBP (Maks 20MB)
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">2. Apresiasi Komunitas</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Beri tanda suka (Like) pada karya yang kamu kagumi dan tuliskan komentar positif untuk menyemangati kreator lainnya.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 text-xs font-semibold text-[#E3B214]">
                  Tersimpan di Fanwork Disukai
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">3. Manajemen Karyamu</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Karya yang telah kamu publikasikan dapat dipantau atau dikelola kapan saja lewat menu Kelola Fanwork di akunmu.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 text-xs font-semibold text-[#66AC6E]">
                  Akses via Profil / Kelola Fanwork
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HERO BANNER & UPLOAD BUTTON */}
      <section className="pb-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="relative flex flex-col items-center justify-end h-[300px] sm:h-[400px] rounded-3xl overflow-hidden shadow-lg p-6 sm:p-10 text-center">
            <Image
              src="/images/Fanwork.png"
              fill
              alt="Fanwork Illustration Banner"
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="relative z-10 max-w-xl">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Punya Karya Maskot atau Poster Lingkungan?
              </h3>
              <p className="text-sm text-gray-200 mb-5 leading-relaxed">
                Jangan simpan di galeri saja! Bagikan ke komunitas Bumi Bersih dan dapatkan apresiasi dari sesama pejuang lingkungan.
              </p>
              <button
                onClick={handleUploadClick}
                className="bg-[#E3B214] hover:bg-yellow-400 text-white font-bold py-3 px-8 sm:px-10 rounded-full transition-all hover:scale-105 shadow-xl active:scale-95 text-sm sm:text-base inline-flex items-center gap-2 mx-auto"
              >
                <Upload size={18} />
                Upload Karyamu Sekarang!
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION GALERI FANWORK KOMUNITAS */}
      <section className="pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-[#66AC6E] mb-2">
              Karya <span className="text-[#E3B214]">Fanwork</span> Komunitas
            </h2>
            <p className="text-gray-600 text-base leading-relaxed">
              Kumpulan ide dan kreativitas inspiratif seputar maskot Fora & Fana serta gerakan menjaga kebersihan bumi.
            </p>
          </div>

          {/* GRID FANWORK */}
          <QuizCard refreshKey={refreshKey} />
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-16 px-4 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center items-center space-x-2 mb-4">
            <span className="w-3 h-3 bg-[#66AC6E] rounded-full"></span>
            <span className="w-3 h-3 bg-[#E3B214] rounded-full"></span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#66AC6E] mb-3">
            Apa yang Bisa <span className="text-yellow-500">Kamu</span> Lakukan?
          </h2>

          <p className="text-[#4A8F53] text-sm sm:text-base mb-8 max-w-2xl mx-auto leading-relaxed">
            Selain membagikan karya seni, mari pelajari langkah-langkah praktis menjaga kebersihan lingkungan dari rumah dan lingkungan sekitarmu.
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3.5">
            <Link
              href="/what-to-do"
              className="bg-[#66AC6E] text-white px-5 sm:px-7 py-2.5 rounded-full font-bold hover:bg-green-700 transition shadow-md text-xs sm:text-sm"
            >
              What To Do
            </Link>
            <Link
              href="/zero-waste-lifestyle"
              className="bg-[#66AC6E] text-white px-5 sm:px-7 py-2.5 rounded-full font-bold hover:bg-green-700 transition shadow-md text-xs sm:text-sm"
            >
              Zero Waste Lifestyle
            </Link>
            <Link
              href="/recycle-bay"
              className="bg-[#66AC6E] text-white px-5 sm:px-7 py-2.5 rounded-full font-bold hover:bg-green-700 transition shadow-md text-xs sm:text-sm"
            >
              Recycle Bay
            </Link>
            <Link
              href="/recycle-craft"
              className="bg-[#E3B214] text-gray-900 px-5 sm:px-7 py-2.5 rounded-full font-bold hover:bg-yellow-400 transition shadow-md text-xs sm:text-sm"
            >
              Recycle Craft
            </Link>
            <Link
              href="/kuis"
              className="bg-emerald-700 text-white px-5 sm:px-7 py-2.5 rounded-full font-bold hover:bg-emerald-800 transition shadow-md text-xs sm:text-sm"
            >
              Kuis Lingkungan
            </Link>
          </div>
        </div>
      </section>

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowUploadModal(false)}
          />

          <div className="relative z-50 w-full max-w-2xl">
            <UploadFanwork
              onClose={() => setShowUploadModal(false)}
              onSuccess={() => {
                setRefreshKey((k) => k + 1);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
