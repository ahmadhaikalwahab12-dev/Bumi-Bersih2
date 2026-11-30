"use client";

import Link from "next/link";
import React, { useEffect, useState, useRef } from "react";
import { ChevronDown, X, Menu, Search, ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

// Katalog laman web untuk fitur pencarian laman lengkap (Requirement 8)
const SITE_PAGES = [
  {
    title: "Kuis Lingkungan",
    href: "/kuis",
    category: "Laman Edukasi & Kuis",
    keywords: ["kuis", "soal", "tanya", "jawab", "quiz", "game", "nilai", "skor", "lingkungan", "ujian"],
    icon: "🎯",
    desc: "Uji wawasan lingkunganmu dengan 15 soal interaktif acak & berhadiah skor",
  },
  {
    title: "What To Do",
    href: "/what-to-do",
    category: "Laman Edukasi",
    keywords: ["what to do", "sampah", "buang sampah", "operasi semut", "pilah", "organik", "anorganik", "sosialisasi", "aksi"],
    icon: "🌱",
    desc: "Panduan langkah nyata pemilahan sampah organik dan anorganik dari rumah",
  },
  {
    title: "Zero Waste Lifestyle",
    href: "/zero-waste-lifestyle",
    category: "Laman Edukasi",
    keywords: ["zero waste", "5r", "refuse", "reduce", "reuse", "recycle", "rot", "gaya hidup", "minim sampah", "plastik"],
    icon: "♻️",
    desc: "Prinsip hidup ramah lingkungan melalui konsep 5R untuk mengurangi timbulan sampah",
  },
  {
    title: "Recycle Bay",
    href: "/recycle-bay",
    category: "Laman Tutorial Video",
    keywords: ["recycle bay", "video", "tutorial", "diy", "youtube", "botol", "kardus", "tonton", "cara buat"],
    icon: "🎥",
    desc: "Kumpulan video tutorial DIY kreasi kerajinan barang bekas langkah demi langkah",
  },
  {
    title: "Recycle Craft",
    href: "/recycle-craft",
    category: "Laman Galeri Kerajinan",
    keywords: ["recycle craft", "kerajinan", "karya", "daur ulang", "galeri", "ide", "pot", "lampu", "organizer", "kain", "kreasi"],
    icon: "🌿",
    desc: "Galeri ide kerajinan daur ulang autentik dari botol, kardus, kain, dan kaleng",
  },
  {
    title: "Fanwork Maskot",
    href: "/fanwork",
    category: "Laman Seni & Komunitas",
    keywords: ["fanwork", "maskot", "fora", "fana", "seni", "gambar", "ilustrasi", "fanart", "upload karya", "komunitas"],
    icon: "🎨",
    desc: "Wadah kreasi seni komunitas terinspirasi dari maskot Bumi Bersih",
  },
  {
    title: "Beranda",
    href: "/",
    category: "Laman Utama",
    keywords: ["home", "beranda", "bumi bersih", "utama", "depan", "awal"],
    icon: "🏠",
    desc: "Halaman pengantar gerakan peduli lingkungan hidup Bumi Bersih",
  },
  {
    title: "Profil Saya",
    href: "/profile",
    category: "Akun Pengguna",
    keywords: ["profil", "profile", "akun", "biodata", "user", "saya", "edit profile"],
    icon: "👤",
    desc: "Lihat dan ubah data akun serta riwayat aktivitas",
  },
  {
    title: "Karya Saya",
    href: "/my-crafts",
    category: "Akun Pengguna",
    keywords: ["karya saya", "my crafts", "kerajinan saya", "upload saya", "kelola karya"],
    icon: "📁",
    desc: "Daftar kerajinan daur ulang yang telah kamu unggah ke Recycle Craft",
  },
  {
    title: "Kelola Fanwork",
    href: "/manage-fanwork",
    category: "Akun Pengguna",
    keywords: ["manage fanwork", "kelola fanwork", "fanwork saya"],
    icon: "🖼️",
    desc: "Kelola karya seni fanart maskot yang telah kamu publikasikan",
  },
  {
    title: "Fanwork yang Disukai",
    href: "/fanwork-liked",
    category: "Akun Pengguna",
    keywords: ["fanwork liked", "disukai", "like", "favorit", "koleksi"],
    icon: "❤️",
    desc: "Kumpulan karya seni fanwork yang telah kamu beri tanda suka",
  },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [avatar, setAvatar] = useState(null);

  const pathname = usePathname();
  const router = useRouter();
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/check", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (res.status === 200) {
          setIsLoggedIn(true);
          const userRes = await fetch("/api/user/me", {
            credentials: "include",
            cache: "no-store",
          });
          if (userRes.ok) {
            const user = await userRes.json();
            setAvatar(user.avatar || null);
          }
        } else {
          setIsLoggedIn(false);
          setAvatar(null);
        }
      } catch {
        setIsLoggedIn(false);
        setAvatar(null);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, [pathname]);

  // Close search suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setIsLoggedIn(false);
    setIsProfileOpen(false);
    router.push("/sign-in");
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!search.trim()) return;
    const q = search.trim();
    setIsSearchFocused(false);
    setIsMenuOpen(false);

    // If query matches a page title closely, jump to page
    const directPage = SITE_PAGES.find(
      (p) => p.title.toLowerCase() === q.toLowerCase()
    );
    if (directPage) {
      router.push(directPage.href);
      return;
    }

    if (pathname === "/fanwork") {
      router.push(`/fanwork?search=${encodeURIComponent(q)}`);
    } else {
      router.push(`/recycle-craft?search=${encodeURIComponent(q)}`);
    }
  };

  // Filter matched pages
  const qClean = search.trim().toLowerCase();
  const matchedPages = qClean
    ? SITE_PAGES.filter(
        (page) =>
          page.title.toLowerCase().includes(qClean) ||
          page.category.toLowerCase().includes(qClean) ||
          page.desc.toLowerCase().includes(qClean) ||
          page.keywords.some((k) => k.toLowerCase().includes(qClean))
      )
    : [];

  if (
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/signin-berhasil" ||
    pathname === "/signup-berhasil"
  ) return null;

  if (isLoading) {
    return (
      <nav className="fixed top-0 w-full bg-[#66AC6E] shadow-md z-50">
        <div className="h-16 flex items-center px-4 sm:px-6">
          <div className="w-24 h-8 bg-white/20 animate-pulse rounded" />
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 w-full bg-[#66AC6E] shadow-md z-50 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-3">

          {/* LOGO */}
          <Link href="/" className="flex items-center shrink-0">
            <Image src="/icon/logo.svg" width={56} height={38} alt="Bumi Bersih Logo" priority />
          </Link>

          {/* DESKTOP MENU */}
          <ul className="hidden md:flex space-x-4 lg:space-x-7 items-center text-sm font-semibold">
            <li className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-1 text-white hover:text-white/80 transition py-2"
              >
                Home <ChevronDown size={15} />
              </button>
              {isDropdownOpen && (
                <div
                  onMouseLeave={() => setIsDropdownOpen(false)}
                  className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl py-2 w-56 z-50 text-gray-800 border border-gray-100 animate-in fade-in zoom-in-95"
                >
                  <Link href="/" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-green-50 hover:text-[#66AC6E] transition">Home</Link>
                  <Link href="/what-to-do" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-green-50 hover:text-[#66AC6E] transition">What To Do</Link>
                  <Link href="/zero-waste-lifestyle" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-green-50 hover:text-[#66AC6E] transition">Zero Waste Lifestyle</Link>
                  <Link href="/recycle-craft" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-green-50 hover:text-[#66AC6E] transition">Recycle Craft</Link>
                  <Link href="/kuis" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-green-50 hover:text-[#66AC6E] transition font-bold text-emerald-600">🎯 Kuis Lingkungan</Link>
                </div>
              )}
            </li>
            <Link href="/recycle-bay" className="text-white hover:text-white/80 transition">Recycle Bay</Link>
            <Link href="/fanwork" className="text-white hover:text-white/80 transition">Fanwork</Link>
            <Link href="/recycle-craft" className="text-white hover:text-white/80 transition">Recycle Craft</Link>
            <Link href="/kuis" className="text-[#FDE047] hover:text-yellow-200 transition font-bold flex items-center gap-1">
              <span>Kuis</span>
              <span className="w-2 h-2 rounded-full bg-yellow-300 animate-ping" />
            </Link>
          </ul>

          {/* SEARCH BAR (TAMPIL DI SETIAP PAGE DENGAN AUTOCOMPLETE LAMAN WEB - Requirement 8) */}
          <div ref={searchBoxRef} className="relative hidden md:block flex-1 max-w-xs lg:max-w-sm">
            <form
              onSubmit={handleSearch}
              className="flex items-center bg-white rounded-full px-3.5 py-1.5 w-full shadow-inner border border-white/60 focus-within:ring-2 focus-within:ring-[#E3B214] transition"
            >
              <Search size={16} className="text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Cari laman, karya, materi..."
                value={search}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setIsSearchFocused(true);
                }}
                className="w-full outline-none text-xs sm:text-sm text-gray-800 placeholder-gray-400 bg-transparent"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-gray-400 hover:text-gray-600 p-0.5"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* DROPDOWN HASIL PENCARIAN LAMAN & KARYA */}
            {isSearchFocused && search.trim() && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 text-gray-800 animate-in fade-in zoom-in-95">
                {matchedPages.length > 0 && (
                  <div className="p-2 border-b border-gray-100">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-3 py-1">
                      Laman Tersedia ({matchedPages.length})
                    </p>
                    <div className="space-y-0.5 max-h-56 overflow-y-auto">
                      {matchedPages.slice(0, 5).map((page) => (
                        <Link
                          key={page.href}
                          href={page.href}
                          onClick={() => {
                            setIsSearchFocused(false);
                            setSearch("");
                          }}
                          className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-green-50 transition group"
                        >
                          <span className="text-lg">{page.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-800 group-hover:text-[#66AC6E] truncate">
                              {page.title}
                            </p>
                            <p className="text-[10px] text-gray-500 truncate">
                              {page.desc}
                            </p>
                          </div>
                          <ArrowRight size={13} className="text-gray-300 group-hover:text-[#66AC6E] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pintasan Pencarian Konten / Galeri */}
                <div className="p-2 bg-gray-50 space-y-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchFocused(false);
                      router.push(`/recycle-craft?search=${encodeURIComponent(search.trim())}`);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white text-left font-medium text-gray-700 transition"
                  >
                    <span>Cari karya &ldquo;<strong>{search}</strong>&rdquo; di Recycle Craft</span>
                    <ArrowRight size={12} className="text-gray-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSearchFocused(false);
                      router.push(`/fanwork?search=${encodeURIComponent(search.trim())}`);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white text-left font-medium text-gray-700 transition"
                  >
                    <span>Cari karya &ldquo;<strong>{search}</strong>&rdquo; di Fanwork Maskot</span>
                    <ArrowRight size={12} className="text-gray-400" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDE: AUTH / PROFILE */}
          <div className="hidden md:flex items-center">
            {!isLoggedIn ? (
              <Link
                href="/sign-in"
                className="bg-[#E3B214] text-white px-5 py-2 rounded-full hover:bg-yellow-500 transition font-semibold text-sm shadow-md"
              >
                Sign In
              </Link>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-white hover:ring-2 hover:ring-yellow-300 transition shrink-0"
                >
                  <Image
                    src={avatar || "/icon/profil.svg"}
                    width={40}
                    height={40}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    unoptimized={typeof avatar === "string" && avatar.startsWith("http")}
                  />
                </button>
                {isProfileOpen && (
                  <div
                    onMouseLeave={() => setIsProfileOpen(false)}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl py-2 border border-gray-100 z-50 text-sm animate-in fade-in zoom-in-95"
                  >
                    <Link href="/profile" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2.5 hover:bg-gray-50 text-gray-700 font-medium">👤 Profil Saya</Link>
                    <Link href="/my-crafts" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2.5 hover:bg-gray-50 text-gray-700 font-medium">🌿 Karya Saya</Link>
                    <Link href="/manage-fanwork" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2.5 hover:bg-gray-50 text-gray-700 font-medium">🎨 Kelola Fanwork</Link>
                    <Link href="/fanwork-liked" onClick={() => setIsProfileOpen(false)} className="block px-4 py-2.5 hover:bg-gray-50 text-gray-700 font-medium">❤️ Fanwork Disukai</Link>
                    <div className="border-t border-gray-100 my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 font-medium transition"
                    >
                      🚪 Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MOBILE TOGGLE (RESPONSIVE BUTTON) */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white p-2 rounded-xl hover:bg-white/10 transition"
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* MOBILE & TABLET DRAWER (Requirement 2 & 8) */}
        {isMenuOpen && (
          <div className="md:hidden bg-[#5EA366] pb-5 pt-3 px-3 space-y-2 rounded-b-3xl shadow-2xl border-t border-white/20 animate-in fade-in slide-in-from-top-4">
            {/* Search Input for Mobile */}
            <form
              onSubmit={(e) => {
                setIsMenuOpen(false);
                handleSearch(e);
              }}
              className="flex items-center bg-white rounded-full px-4 py-2.5 w-full shadow-inner"
            >
              <Search size={16} className="text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Cari laman, karya, materi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full outline-none text-sm text-gray-800 placeholder-gray-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-gray-400 p-1"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Mobile matched pages suggestion list */}
            {search.trim() && matchedPages.length > 0 && (
              <div className="bg-white rounded-2xl p-2 shadow-lg space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 py-1">
                  Laman Web Ditemukan:
                </p>
                {matchedPages.slice(0, 4).map((page) => (
                  <Link
                    key={page.href}
                    href={page.href}
                    onClick={() => {
                      setIsMenuOpen(false);
                      setSearch("");
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-green-50 text-gray-800 text-xs font-semibold"
                  >
                    <span>{page.icon}</span>
                    <span>{page.title}</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Navigation Links */}
            <div className="space-y-1 pt-1">
              <Link href="/" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-white hover:bg-white/10 rounded-xl text-sm font-medium">🏠 Home</Link>
              <Link href="/what-to-do" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-white hover:bg-white/10 rounded-xl text-sm font-medium">🌱 What To Do</Link>
              <Link href="/zero-waste-lifestyle" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-white hover:bg-white/10 rounded-xl text-sm font-medium">♻️ Zero Waste Lifestyle</Link>
              <Link href="/recycle-bay" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-white hover:bg-white/10 rounded-xl text-sm font-medium">🎥 Recycle Bay</Link>
              <Link href="/recycle-craft" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-white hover:bg-white/10 rounded-xl text-sm font-medium">🌿 Recycle Craft</Link>
              <Link href="/fanwork" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 text-white hover:bg-white/10 rounded-xl text-sm font-medium">🎨 Fanwork</Link>
              <Link href="/kuis" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2.5 bg-yellow-400 text-gray-900 rounded-xl text-sm font-bold shadow-md">🎯 Kuis Lingkungan (Mulai Kuis)</Link>
            </div>

            {/* Mobile Auth Actions */}
            <div className="border-t border-white/20 pt-2">
              {!isLoggedIn ? (
                <Link
                  href="/sign-in"
                  onClick={() => setIsMenuOpen(false)}
                  className="block text-center bg-white text-[#66AC6E] py-2.5 rounded-xl text-sm font-bold shadow-md"
                >
                  Sign In
                </Link>
              ) : (
                <div className="space-y-1">
                  <Link href="/profile" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">👤 Profil Saya</Link>
                  <Link href="/my-crafts" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">📁 Karya Saya</Link>
                  <Link href="/manage-fanwork" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">🖼️ Kelola Fanwork</Link>
                  <Link href="/fanwork-liked" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">❤️ Fanwork Disukai</Link>
                  <button
                    onClick={() => { setIsMenuOpen(false); handleLogout(); }}
                    className="block w-full text-left px-4 py-2 text-red-200 hover:bg-white/10 rounded-lg text-sm font-medium"
                  >
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
