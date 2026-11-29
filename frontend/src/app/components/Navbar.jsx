"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { ChevronDown, X, Menu, Search } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [avatar, setAvatar] = useState(null);

  const pathname = usePathname();
  const router = useRouter();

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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setIsLoggedIn(false);
    setIsProfileOpen(false);
    router.push("/sign-in");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    const q = search.trim();
    if (pathname === "/fanwork") {
      router.push(`/fanwork?search=${encodeURIComponent(q)}`);
    } else {
      router.push(`/recycle-craft?search=${encodeURIComponent(q)}`);
    }
  };

  if (
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/signin-berhasil" ||
    pathname === "/signup-berhasil"
  ) return null;

  if (isLoading) {
    return (
      <nav className="fixed top-0 w-full bg-[#66AC6E] shadow-md z-50">
        <div className="h-16 flex items-center px-6">
          <div className="w-24 h-8 bg-white/20 animate-pulse rounded" />
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 w-full bg-[#66AC6E] shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* LOGO */}
          <Link href="/" className="flex items-center">
            <Image src="/icon/logo.svg" width={60} height={40} alt="logo" />
          </Link>

          {/* DESKTOP MENU */}
          <ul className="hidden md:flex space-x-6 lg:space-x-8 items-center">
            <li className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-1 text-white font-medium hover:text-white/80 transition"
              >
                Home <ChevronDown size={16} />
              </button>
              {isDropdownOpen && (
                <div
                  onMouseLeave={() => setIsDropdownOpen(false)}
                  className="absolute top-full left-0 mt-3 bg-white rounded-xl shadow-lg py-2 w-52 z-50 text-gray-800"
                >
                  <Link href="/" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-100">Home</Link>
                  <Link href="/what-to-do" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-100">What To Do</Link>
                  <Link href="/zero-waste-lifestyle" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-100">Zero Waste Lifestyle</Link>
                  <Link href="/recycle-craft" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-100">Recycle Craft</Link>
                  <Link href="/kuis" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 hover:bg-gray-100">Kuis Lingkungan</Link>
                </div>
              )}
            </li>
            <Link href="/recycle-bay" className="text-white font-medium hover:text-white/80 transition text-sm">Recycle Bay</Link>
            <Link href="/fanwork" className="text-white font-medium hover:text-white/80 transition text-sm">Fanwork</Link>
            <Link href="/recycle-craft" className="text-white font-medium hover:text-white/80 transition text-sm">Recycle Craft</Link>
            <Link href="/kuis" className="text-white font-medium hover:text-white/80 transition text-sm">Kuis</Link>
          </ul>

          {/* SEARCH BAR - TAMPIL DI SEMUA HALAMAN */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center bg-white rounded-lg px-3 py-1.5 w-[200px] lg:w-[260px] shadow-inner"
          >
            <Search size={16} className="text-gray-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Cari karya atau ide..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full outline-none text-xs sm:text-sm text-gray-800 placeholder-gray-400 bg-transparent"
            />
          </form>

          {/* RIGHT SIDE */}
          <div className="hidden md:flex items-center">
            {!isLoggedIn ? (
              <Link
                href="/sign-in"
                className="bg-[#E3B214] text-white px-6 py-2 rounded-lg hover:bg-yellow-500 transition font-medium inline-block"
              >
                Sign In
              </Link>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-white"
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
                  <div className="absolute right-0 mt-3 w-44 bg-white rounded-xl shadow-xl py-2">
                    <Link href="/profile" className="block px-4 py-2 hover:bg-gray-100">Profile</Link>
                    <Link href="/my-crafts" className="block px-4 py-2 hover:bg-gray-100">Karya Saya</Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MOBILE TOGGLE */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-white">
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {isMenuOpen && (
          <div className="md:hidden bg-[#66AC6E] pb-4 pt-2 px-3 space-y-2 border-t border-white/20">
            {/* Search Input for Mobile */}
            <form
              onSubmit={(e) => {
                setIsMenuOpen(false);
                handleSearch(e);
              }}
              className="flex items-center bg-white rounded-lg px-3 py-2 w-full shadow-sm"
            >
              <Search size={16} className="text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Cari karya atau ide..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full outline-none text-sm text-gray-800 placeholder-gray-400"
              />
            </form>
            <Link href="/" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Home</Link>
            <Link href="/what-to-do" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">What To Do</Link>
            <Link href="/zero-waste-lifestyle" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Zero Waste Lifestyle</Link>
            <Link href="/recycle-bay" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Recycle Bay</Link>
            <Link href="/fanwork" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Fanwork</Link>
            <Link href="/recycle-craft" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Recycle Craft</Link>
            <Link href="/kuis" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Kuis Lingkungan</Link>
            {!isLoggedIn ? (
              <Link href="/sign-in" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Sign In</Link>
            ) : (
              <>
                <Link href="/profile" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Profile</Link>
                <Link href="/my-crafts" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 text-white hover:bg-white/10 rounded-lg text-sm font-medium">Karya Saya</Link>
                <button onClick={() => { setIsMenuOpen(false); handleLogout(); }} className="block w-full text-left px-4 py-2 text-red-200 hover:bg-white/10 rounded-lg text-sm font-medium">Sign Out</button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}