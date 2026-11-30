"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Heart, Upload, Palette, MessageCircle, HelpCircle, ArrowRight, ShieldCheck } from "lucide-react";

import QuizCard from "@/app/components/QuizCard";
import UploadFanwork from "@/app/components/UploadFanwork";

export default function Fanwork() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const router = useRouter();

  const handleUploadClick = async () => {
    try {
      const res = await fetch("/api/auth/check", { credentials: "include" });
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
    <div className="min-h-screen bg-slate-50/50">
      {/* HERO SECTION */}
      <section id="fanwork" className="pt-24 sm:pt-28 pb-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-br from-[#66AC6E] to-[#4A8F53] rounded-3xl shadow-xl p-6 sm:p-10 md:p-12 text-white relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-semibold mb-3 border border-white/25">
                  <Palette size={14} className="text-[#E3B214]" /> Galeri Kreatif Komunitas
                </span>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight">
                  Fan<span className="text-[#E3B214]">work</span> Bumi Bersih
                </h1>
              </div>
              <div className="flex items-center space-x-2 shrink-0">
                <span className="w-3.5 h-3.5 bg-white rounded-full"></span>
                <span className="w-3.5 h-3.5 bg-[#E3B214] rounded-full"></span>
              </div>
            </div>

            <p className="text-base sm:text-lg leading-relaxed mb-4 font-semibold text-yellow-100">
              Sampaikan Pesan Peduli Bumi Lewat Sentuhan Karya Seni & Kreativitas!
            </p>

            <p className="text-sm sm:text-base leading-relaxed text-white/95 max-w-3xl">
              Halaman <strong>Fanwork</strong> adalah ruang pameran karya seni komunitas Bumi Bersih. Di sini, kamu bisa membagikan ilustrasi, komik pendek, poster lingkungan, maupun kerajinan bertema maskot <strong>Fora dan Fana</strong>. Mari menginspirasi masyarakat agar lebih peduli kebersihan dan kelestarian alam melalui karya visual yang menarik!
            </p>
          </div>
        </div>
      </section>

      {/* TENTANG HALAMAN FANWORK (PANDUAN & KEJELASAN PAGE - Requirement 7) */}
      <section className="py-6 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200/80">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-8 h-8 rounded-xl bg-green-100 text-[#66AC6E] flex items-center justify-center font-bold">
                <HelpCircle size={18} />
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                Panduan & Maksud Halaman <span className="text-[#66AC6E]">Fanwork</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1 */}
              <div className="bg-green-50/60 border border-green-100 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-2xl mb-2">🎨</div>
                  <h3 className="font-bold text-gray-900 text-base mb-1.5">1. Apa yang Bisa Diunggah?</h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Ilustrasi digital, lukisan manual, poster kampanye lingkungan, komik edukasi, atau foto karya daur ulang maskot Fora & Fana.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-green-200/60 text-[11px] font-semibold text-[#4A8F53]">
                  Format: JPG, PNG, GIF, WEBP (Maks 20MB)
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-yellow-50/60 border border-yellow-100 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-2xl mb-2">❤️</div>
                  <h3 className="font-bold text-gray-900 text-base mb-1.5">2. Apresiasi Komunitas</h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Beri tanda suka (Like) pada karya yang kamu kagumi dan tuliskan komentar positif untuk menyemangati kreator lainnya.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-yellow-200/60 text-[11px] font-semibold text-amber-700">
                  Tersimpan di menu &ldquo;Fanwork Liked&rdquo;
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-2xl mb-2">📁</div>
                  <h3 className="font-bold text-gray-900 text-base mb-1.5">3. Manajemen Karyamu</h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Karya yang telah kamu publikasikan dapat dipantau, diedit, atau dikelola kapan saja lewat menu &ldquo;Kelola Fanwork&rdquo;.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-blue-200/60 text-[11px] font-semibold text-blue-700">
                  Akses via Profil / Manage Fanwork
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HERO BANNER & UPLOAD BUTTON */}
      <section className="pb-8 px-4">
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
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white mb-2">
                Punya Karya Maskot atau Poster Lingkungan?
              </h3>
              <p className="text-xs sm:text-sm text-gray-200 mb-5">
                Jangan simpan di galeri saja! Bagikan ke komunitas Bumi Bersih dan dapatkan apresiasi dari sesama pejuang lingkungan.
              </p>
              <button
                onClick={handleUploadClick}
                className="bg-[#E3B214] hover:bg-yellow-400 text-gray-900 font-extrabold py-3 px-8 sm:px-10 rounded-full transition-all hover:scale-105 shadow-xl active:scale-95 text-sm sm:text-base flex items-center gap-2 mx-auto"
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
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-2 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-800">
                Eksplorasi Karya <span className="text-[#66AC6E]">Sobat Bumi</span>
              </h2>
              <p className="text-gray-500 text-xs sm:text-sm">
                Lihat ide dan kreativitas teman-teman lainnya seputar maskot dan gerakan lingkungan
              </p>
            </div>
          </div>

          {/* GRID FANWORK */}
          <QuizCard />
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
              🎯 Kuis Lingkungan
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
                if (typeof window !== "undefined") {
                  window.location.reload();
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
