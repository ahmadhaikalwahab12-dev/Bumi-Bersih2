"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PlayCircle, ExternalLink } from "lucide-react";

const TUTORIAL_VIDEOS = [
  {
    id: "pdDs1bWLKsM",
    title: "Pot Tanaman dari Botol Bekas",
    channel: "Crafty BOB",
    category: "Botol Plastik",
    steps: [
      "Potong bagian bawah botol plastik sesuai tinggi pot yang diinginkan.",
      "Buat lubang kecil di bagian dasar untuk aliran air.",
      "Isi dengan tanah dan tanam bibit tanaman favoritmu.",
    ],
  },
  {
    id: "bupvkGiKBt0",
    title: "Wadah Serbaguna dari Kardus Bekas",
    channel: "Titiz Craft",
    category: "Kardus & Kertas",
    steps: [
      "Potong kardus sesuai ukuran kotak penyimpanan yang diinginkan.",
      "Rekatkan sisi-sisinya menggunakan lem tembak agar kokoh.",
      "Lapisi dengan kertas kado atau hias sesuai selera.",
    ],
  },
  {
    id: "rcw0ch2fxn8",
    title: "Tas Ramah Lingkungan dari Kaos Lama",
    channel: "Amenia Vellina",
    category: "Kain & Kaleng",
    steps: [
      "Gunting bagian lengan dan kerah leher kaos bekas.",
      "Buat potongan rumbai di bagian bawah lalu ikat rapat.",
      "Tas belanja ramah lingkungan siap dipakai tanpa dijahit!",
    ],
  },
  {
    id: "ek9grXhaEZQ",
    title: "3 Ide Kreatif Botol Plastik & Kardus",
    channel: "RiriZ DIY",
    category: "Botol Plastik",
    steps: [
      "Siapkan botol plastik bekas, kardus, gunting, dan lem tembak.",
      "Bentuk potongan botol menjadi wadah pensil dan organizer meja.",
      "Tambahkan alas kardus dan pita hias untuk hasil estetik.",
    ],
  },
  {
    id: "peZt7THk5nY",
    title: "Kerajinan Daur Ulang Botol & Kertas Kado",
    channel: "Elnita Note",
    category: "Botol Plastik",
    steps: [
      "Bersihkan botol air mineral dan potong bagian atasnya.",
      "Buat pola lingkaran dari kardus sebagai penutup atau alas.",
      "Balut permukaan dengan kertas hias agar rapi dan menarik.",
    ],
  },
  {
    id: "isapZhzPyDM",
    title: "Organizer Meja dari Barang Bekas",
    channel: "Handcraft Indro",
    category: "Kardus & Kertas",
    steps: [
      "Gabungkan potongan botol plastik dan sekat kardus tebal.",
      "Susun beberapa ruang sekat untuk menyimpan alat tulis.",
      "Cat atau lapisi permukaan luar dengan kertas bermotif.",
    ],
  },
  {
    id: "zDvTlPqj8Ik",
    title: "Bunga Hias dari Tutup Botol & Kardus",
    channel: "Vetty Ayu - DIY",
    category: "Botol Plastik",
    steps: [
      "Kumpulkan tutup botol plastik warna-warni yang sudah dicuci.",
      "Susun membentuk kelopak bunga di atas papan kardus berlapis.",
      "Tambahkan batang kertas dan daun sebagai hiasan dinding.",
    ],
  },
  {
    id: "WPx7goJqXYY",
    title: "Kreasi Unik Botol Plastik untuk Sekolah",
    channel: "Handcraft Indro",
    category: "Botol Plastik",
    steps: [
      "Potong botol plastik menjadi dua bagian dengan cutter rapi.",
      "Lapisi bagian tepi agar aman dan tidak tajam saat disentuh.",
      "Hias menjadi celengan atau wadah alat tulis yang unik.",
    ],
  },
  {
    id: "OkgNxrKVd0Y",
    title: "Tempat Tisu Cantik dari Kardus & Botol",
    channel: "Lista Tsurayya",
    category: "Kardus & Kertas",
    steps: [
      "Buat rangka kotak tisu dari kardus bekas berukuran standar.",
      "Lubangi bagian atas sebagai jalur keluar lembar tisu.",
      "Tambahkan aksen dekoratif dari potongan botol plastik dan tali.",
    ],
  },
  {
    id: "4OeyIvtItys",
    title: "Rak Gantung Serbaguna dari Botol Plastik",
    channel: "Lista Tsurayya",
    category: "Botol Plastik",
    steps: [
      "Potong beberapa botol plastik dengan tinggi yang seragam.",
      "Tempelkan pada papan kardus berlapis menggunakan lem kuat.",
      "Pasang tali gantung untuk ditempatkan di dinding kamar atau dapur.",
    ],
  },
  {
    id: "ZCXnP-DkjiA",
    title: "12 Ide Kreatif Botol, Kardus & Kaleng Bekas",
    channel: "Creative Crafts",
    category: "Kain & Kaleng",
    steps: [
      "Cuci bersih kaleng bekas makanan dan keringkan sepenuhnya.",
      "Balut bagian luar kaleng menggunakan kain perca atau tali rami.",
      "Gunakan sebagai pot mini, tempat sendok, atau tempat kuas.",
    ],
  },
  {
    id: "2SoROsYQPeE",
    title: "Kompilasi Kreasi Terbaik Barang Bekas",
    channel: "Creative Crafts",
    category: "Kain & Kaleng",
    steps: [
      "Pilih limbah rumah tangga bersih seperti kaleng, botol, atau kardus.",
      "Ikuti teknik pemotongan dan penyambungan aman sesuai panduan.",
      "Ubah barang tak terpakai menjadi dekorasi rumah bernilai guna.",
    ],
  },
];

const CATEGORIES = ["Semua", "Botol Plastik", "Kardus & Kertas", "Kain & Kaleng"];

export default function RecycleBay() {
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const filteredVideos =
    selectedCategory === "Semua"
      ? TUTORIAL_VIDEOS
      : TUTORIAL_VIDEOS.filter((v) => v.category === selectedCategory);

  return (
    <div className="min-h-screen bg-white">
      {/* HERO SECTION 1 */}
      <section id="recycle-bay" className="pt-28 pb-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="bg-[#66AC6E] rounded-3xl shadow-xl p-8 md:p-12 text-white">
            <div className="flex justify-between items-start mb-6">
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">
                Recycle <span className="text-[#E3B214]">Bay</span>
              </h1>
              <div className="flex items-end space-x-2">
                <span className="w-4 h-4 bg-white rounded-full"></span>
                <span className="w-4 h-4 bg-[#E3B214] rounded-full"></span>
              </div>
            </div>

            <p className="text-lg leading-relaxed mb-4 font-bold">
              Siap Mengubah Sampah Jadi Karya?
            </p>

            <p className="text-lg leading-relaxed mb-4">
              Mulai dari rumah sendiri, kamu bisa berkontribusi untuk menjaga
              kebersihan lingkungan. Yuk, tonton kumpulan video tutorial langkah
              demi langkah untuk mendaur ulang barang bekas jadi karya yang berguna!
            </p>

            <p className="text-lg leading-relaxed">
              Jangan buang botol plastik, kardus, kaos lama, atau kaleng bekas!
              Dengan sedikit ide kreatif, barang tak terpakai bisa disulap
              menjadi barang bermanfaat bernilai tinggi.
            </p>
          </div>
        </div>
      </section>

      {/* FILTER KATEGORI VIDEO */}
      <section className="pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#66AC6E]">
                Koleksi Video <span className="text-[#E3B214]">Tutorial DIY</span>
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                Menampilkan {filteredVideos.length} dari {TUTORIAL_VIDEOS.length} video panduan daur ulang terverifikasi
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-[#66AC6E] text-white shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-green-50 hover:text-[#66AC6E]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO TUTORIALS GRID */}
      <section className="pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredVideos.map((video) => (
              <div
                key={video.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-shadow overflow-hidden border border-gray-200 flex flex-col justify-between"
              >
                <div>
                  <div className="bg-[#66AC6E] px-6 pt-5 pb-3 text-white rounded-t-3xl">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full">
                        {video.category}
                      </span>
                      <PlayCircle size={16} className="text-[#E3B214] shrink-0" />
                    </div>
                    <h3 className="text-lg font-semibold line-clamp-1" title={video.title}>
                      {video.title}
                    </h3>
                    <p className="text-xs opacity-90">Channel: {video.channel}</p>
                  </div>

                  <div className="relative bg-black">
                    <iframe
                      className="w-full aspect-video"
                      src={`https://www.youtube.com/embed/${video.id}`}
                      title={video.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>

                  <div className="p-6 pb-4">
                    <p className="font-semibold text-base text-[#66AC6E]">
                      Cara <span className="text-[#E3B214]">Pembuatan :</span>
                    </p>

                    <ul className="text-gray-700 text-sm mt-2 space-y-1.5 list-decimal list-inside leading-relaxed">
                      {video.steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <a
                    href={`https://www.youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#E3B214] hover:bg-yellow-500 text-white font-semibold py-2.5 rounded-full flex items-center justify-center gap-2 transition shadow-md text-sm"
                  >
                    <span>Lihat di YouTube</span>
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Maskot Section */}
      <section className="py-12 sm:py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="relative">
            <div className="bg-[#66AC6E] rounded-3xl sm:rounded-[50px] shadow-2xl overflow-visible ml-0 sm:ml-20 md:ml-40">
              <div className="flex flex-col md:flex-row items-center py-6 sm:py-8 md:py-12 pl-6 sm:pl-8 md:pl-48 pr-6 sm:pr-8 md:pr-12 gap-4 md:gap-0">
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-xl sm:text-2xl md:text-4xl font-bold mb-3 sm:mb-4 text-white">
                    Menyukai <span className="text-[#E3B214]">Maskot</span> Kami?
                  </h2>
                  <p className="text-sm sm:text-base md:text-lg text-white leading-relaxed max-w-2xl mx-auto md:mx-0">
                    Kunjungi halaman fanwork kami untuk melihat hasil karya sobat Bumi Bersih lainnya,
                    atau ikut serta mengupload karyamu dan bantu sebarkan kesadaran isu lingkungan.
                  </p>
                </div>

                <div className="hidden md:flex flex-col items-end gap-3 ml-8">
                  <div className="flex gap-2 mr-2">
                    <span className="w-3 h-3 bg-white rounded-full"></span>
                    <span className="w-3 h-3 bg-[#E3B214] rounded-full"></span>
                  </div>

                  <Link href="/fanwork">
                    <button className="bg-[#E3B214] hover:bg-yellow-300 text-white px-10 py-4 rounded-full font-bold transition-all duration-300 hover:scale-105 shadow-xl whitespace-nowrap active:scale-95">
                      Lihat Fanwork
                    </button>
                  </Link>
                </div>

                <div className="md:hidden w-full max-w-sm">
                  <Link href="/fanwork">
                    <button className="bg-[#E3B214] hover:bg-yellow-300 text-white px-8 py-3 rounded-full font-bold w-full transition-all duration-300 hover:scale-105 shadow-lg active:scale-95">
                      Lihat Fanwork
                    </button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Maskot Image */}
            <div className="hidden sm:block absolute -left-8 sm:-left-10 md:-left-12 top-1/2 -translate-y-1/2 z-10">
              <div className="w-40 h-40 sm:w-48 sm:h-48 md:w-72 md:h-72 lg:w-80 lg:h-80 rounded-full bg-[#66AC6E] p-2 sm:p-2.5 shadow-2xl">
                <div className="relative w-full h-full rounded-full border-4 sm:border-6 md:border-8 border-[#E3B214] bg-white overflow-hidden">
                  <Image
                    src="/images/Maskot.png"
                    fill
                    alt="Maskot Bumi Bersih"
                    className="object-cover scale-137"
                    sizes="(max-width: 640px) 192px, (max-width: 768px) 256px, (max-width: 1024px) 320px, (max-width: 1280px) 384px, 420px"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-50 rounded-3xl shadow-xl p-8 md:p-10 text-center border-2 border-gray-100">
            <div className="flex justify-center gap-2 mb-4">
              <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
              <span className="w-3 h-3 bg-[#66AC6E] rounded-full"></span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold mb-4 text-[#66AC6E]">
              Apa yang Bisa <span className="text-[#66AC6E]">Kamu</span>{" "}
              <span className="text-yellow-500">Lakukan?</span>
            </h2>

            <p className="text-[#66AC6E] leading-relaxed mb-6 max-w-2xl mx-auto">
              Pelajari berbagai langkah sederhana yang bisa kamu mulai sekarang untuk menjaga kebersihan lingkungan dan memberi dampak nyata di sekitarmu.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/what-to-do">
                <button className="bg-[#66AC6E] hover:bg-green-700 text-white px-8 py-3.5 rounded-full font-bold transition-all duration-300 hover:scale-105 shadow-lg whitespace-nowrap active:scale-95 text-sm sm:text-base">
                  What To Do
                </button>
              </Link>
              <Link href="/zero-waste-lifestyle">
                <button className="bg-[#66AC6E] hover:bg-green-700 text-white px-8 py-3.5 rounded-full font-bold transition-all duration-300 hover:scale-105 shadow-lg whitespace-nowrap active:scale-95 text-sm sm:text-base">
                  Zero Waste Lifestyle
                </button>
              </Link>
              <Link href="/recycle-craft">
                <button className="bg-[#E3B214] hover:bg-yellow-500 text-white px-8 py-3.5 rounded-full font-bold transition-all duration-300 hover:scale-105 shadow-lg whitespace-nowrap active:scale-95 text-sm sm:text-base">
                  Recycle Craft
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
