"use client";
import React, { useState, useEffect } from "react";
import { Heart, MessageCircle, X, Search, RotateCcw, Maximize2, Send, Share2, Sparkles, User, Clock } from "lucide-react";
import Image from "next/image";

/* =========================================================================
   CARD ITEM COMPONENT (KARTU FANWORK MODERN & ELEGAN)
   ========================================================================= */
function CardItem({
  id,
  username = "Sobat Bumi",
  likes: initialLikes = 0,
  commentsCount: initialCommentsCount = 0,
  title = "Karya Fanwork",
  description = "",
  imageUrl,
  createdAt,
}) {
  const numLikes =
    typeof initialLikes === "number"
      ? initialLikes
      : Array.isArray(initialLikes)
      ? initialLikes.length
      : 0;

  const [likes, setLikes] = useState(numLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Komentar state
  const [comments, setComments] = useState([]);
  const [commentsCount, setCommentsCount] = useState(initialCommentsCount);
  const [newComment, setNewComment] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [copiedShare, setCopiedShare] = useState(false);

  const isNumericId = typeof id === "number" || (!isNaN(Number(id)) && Number(id) > 0);

  // 1. Cek status like awal
  useEffect(() => {
    if (isNumericId) {
      fetch(`/api/fanworks/${id}/likes`, { credentials: "include" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json?.success && json.data) {
            setIsLiked(!!json.data.isLiked);
            if (typeof json.data.totalLikes === "number") {
              setLikes(json.data.totalLikes);
            }
          }
        })
        .catch(() => {});
    }
  }, [id, isNumericId]);

  // 2. Fetch komentar saat modal komentar dibuka
  useEffect(() => {
    if (isCommentOpen && isNumericId) {
      setIsLoadingComments(true);
      fetch(`/api/fanworks/${id}/comments`, { credentials: "include" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json?.success && Array.isArray(json.data)) {
            setComments(json.data);
            setCommentsCount(json.data.length);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoadingComments(false));
    }
  }, [isCommentOpen, id, isNumericId]);

  // 3. Toggle Like dengan animasi bounce
  const toggleLike = async (e) => {
    if (e) e.stopPropagation();
    if (isLiking) return;
    setIsLiking(true);

    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikes((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    if (isNumericId) {
      try {
        await fetch(`/api/fanworks/${id}/likes`, {
          method: nextLiked ? "POST" : "DELETE",
          credentials: "include",
        });
      } catch (err) {
        console.error("Gagal memperbarui status like:", err);
      }
    }
    setIsLiking(false);
  };

  // 4. Submit Komentar Baru
  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmittingComment) return;

    if (!isNumericId) {
      // Demo fallback
      const demoComment = {
        id: Date.now(),
        content: newComment.trim(),
        user: { name: "Anda" },
        createdAt: new Date().toISOString(),
      };
      setComments([demoComment, ...comments]);
      setCommentsCount((prev) => prev + 1);
      setNewComment("");
      return;
    }

    setIsSubmittingComment(true);
    setCommentError("");

    try {
      const res = await fetch(`/api/fanworks/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment.trim() }),
        credentials: "include",
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal mengirim komentar. Silakan login terlebih dahulu.");
      }

      if (json.success && json.data) {
        setComments((prev) => [json.data, ...prev]);
        setCommentsCount((prev) => prev + 1);
        setNewComment("");
      }
    } catch (err) {
      setCommentError(err.message || "Terjadi kesalahan saat mengirim komentar");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // 5. Share link karya
  const handleShare = (e) => {
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const shareUrl = `${window.location.origin}/fanwork?search=${encodeURIComponent(title)}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2000);
      }
    }
  };

  const safeImgSrc = imgError || !imageUrl ? "/images/img_plc.svg" : imageUrl;

  return (
    <>
      {/* KARTU UTAMA */}
      <div className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden relative">
        
        {/* HEADER KREATOR */}
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-gray-50 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#66AC6E] to-emerald-400 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              {username.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-gray-900 truncate">
                {username}
              </h4>
              <p className="text-[11px] text-gray-400 flex items-center gap-1 truncate">
                <span>Kreator Komunitas</span>
              </p>
            </div>
          </div>

          {/* BADGE TIPE KARYA */}
          <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-full shrink-0">
            Fanart
          </span>
        </div>

        {/* GAMBAR KARYA */}
        <div
          onClick={() => setIsZoomOpen(true)}
          className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden cursor-pointer"
        >
          <Image
            src={safeImgSrc}
            alt={title || "Karya Fanwork"}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgError(true)}
            unoptimized={typeof safeImgSrc === "string" && (safeImgSrc.startsWith("http") || safeImgSrc.endsWith(".svg"))}
          />

          {/* GRADIENT OVERLAY ON HOVER */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <div className="w-full flex items-center justify-between text-white text-xs">
              <span className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 border border-white/20">
                <Maximize2 size={13} /> Perbesar Gambar
              </span>
              <span className="bg-black/40 backdrop-blur-md px-2.5 py-1.5 rounded-full font-medium border border-white/20">
                {likes} Suka
              </span>
            </div>
          </div>
        </div>

        {/* KONTEN KARTU (JUDUL & DESKRIPSI) */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 group-hover:text-[#66AC6E] transition-colors line-clamp-1 mb-1.5">
              {title}
            </h3>
            <p className="text-gray-600 text-xs sm:text-sm line-clamp-2 leading-relaxed">
              {description || "Karya seni kreatif bertema kepedulian lingkungan dan maskot Bumi Bersih."}
            </p>
          </div>

          {/* ACTION BAR DI BAWAH KARTU */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
            
            {/* TOMBOL LIKE */}
            <button
              onClick={toggleLike}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all active:scale-95 ${
                isLiked
                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100"
              }`}
              title={isLiked ? "Batal Suka" : "Beri Tanda Suka"}
            >
              <Heart
                size={16}
                className={`transition-transform duration-200 ${
                  isLiked ? "fill-red-500 text-red-500 scale-110" : "text-gray-500"
                }`}
              />
              <span>{likes}</span>
            </button>

            {/* TOMBOL KOMENTAR */}
            <button
              onClick={() => setIsCommentOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gray-50 hover:bg-green-50 hover:text-[#66AC6E] text-gray-700 transition active:scale-95 flex-1 justify-center"
              title="Lihat & Tulis Komentar"
            >
              <MessageCircle size={16} className="text-[#66AC6E]" />
              <span>{commentsCount > 0 ? `${commentsCount} Komentar` : "Komentar"}</span>
            </button>

            {/* TOMBOL BAGIKAN */}
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition active:scale-95"
              title={copiedShare ? "Link tersalin!" : "Salin link karya"}
            >
              <Share2 size={16} />
            </button>
          </div>

          {copiedShare && (
            <div className="mt-2 text-center text-[11px] font-semibold text-emerald-600 bg-emerald-50 py-1 rounded-lg">
              Tautan karya berhasil disalin ke clipboard!
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
         MODAL ZOOM GAMBAR LENGKAP
         ========================================================================= */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal Zoom */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#66AC6E] text-white flex items-center justify-center font-bold text-sm">
                  {username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm sm:text-base">{title}</h3>
                  <p className="text-xs text-gray-400">Karya oleh {username}</p>
                </div>
              </div>
              <button
                onClick={() => setIsZoomOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Gambar Modal Zoom */}
            <div className="flex-1 bg-neutral-900 flex items-center justify-center overflow-auto p-4 min-h-[300px]">
              <Image
                src={safeImgSrc}
                alt={title || "Karya Fanwork"}
                width={1200}
                height={900}
                className="rounded-xl object-contain max-h-[65vh] w-auto mx-auto shadow-md"
                unoptimized={typeof safeImgSrc === "string" && (safeImgSrc.startsWith("http") || safeImgSrc.endsWith(".svg"))}
              />
            </div>

            {/* Footer Modal Zoom */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <p className="text-xs sm:text-sm text-gray-600 max-w-xl">
                {description || "Karya seni terinspirasi dari maskot Bumi Bersih."}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleLike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                    isLiked
                      ? "bg-red-500 text-white hover:bg-red-600"
                      : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}
                >
                  <Heart size={14} className={isLiked ? "fill-white" : ""} />
                  <span>{likes} Suka</span>
                </button>
                <button
                  onClick={() => {
                    setIsZoomOpen(false);
                    setIsCommentOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#66AC6E] text-white hover:bg-green-700 transition shadow-sm"
                >
                  <MessageCircle size={14} />
                  <span>Komentari</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
         MODAL INTERAKTIF KOMENTAR & DISKUSI
         ========================================================================= */}
      {isCommentOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setIsCommentOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Komentar */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div>
                <h3 className="font-extrabold text-lg text-gray-900">Diskusi & Apresiasi</h3>
                <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{title}</p>
              </div>
              <button
                onClick={() => setIsCommentOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Daftar Komentar */}
            <div className="p-5 flex-1 overflow-y-auto space-y-3.5 bg-gray-50/50">
              {isLoadingComments ? (
                <div className="py-8 text-center text-xs text-gray-400">
                  Memuat komentar...
                </div>
              ) : comments.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-green-50 text-[#66AC6E] flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                    <MessageCircle size={22} />
                  </div>
                  <p className="text-sm font-bold text-gray-700">Belum ada komentar</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Jadilah yang pertama memberikan apresiasi atau ulasan untuk karya ini!
                  </p>
                </div>
              ) : (
                comments.map((c, index) => (
                  <div
                    key={c.id || index}
                    className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-xs text-gray-800">
                        {c.user?.name || "Pengguna Bumi Bersih"}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString("id-ID") : "Baru saja"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed break-words">
                      {c.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Form Tulis Komentar */}
            <form onSubmit={handleSendComment} className="p-4 border-t border-gray-100 bg-white shrink-0">
              {commentError && (
                <div className="mb-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                  {commentError}
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Tulis komentar atau apresiasi..."
                  className="flex-1 border border-gray-200 rounded-full px-4 py-2.5 text-xs sm:text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#66AC6E] placeholder-gray-400"
                  maxLength={500}
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || isSubmittingComment}
                  className="bg-[#66AC6E] hover:bg-green-700 disabled:opacity-50 disabled:hover:bg-[#66AC6E] text-white p-2.5 rounded-full transition shadow-sm active:scale-95 shrink-0"
                  title="Kirim Komentar"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* =========================================================================
   GRID KUMPULAN FANWORK (KOMPONEN UTAMA)
   ========================================================================= */
export default function QuizCard() {
  const [fanworks, setFanworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Data contoh fanwork awal jika database belum ada data
  const exampleFanworks = [
    {
      id: "example-1",
      user: { name: "Sobat Bumi Hijau" },
      title: "Flora & Fana: Pahlawan Pemilah Sampah",
      description: "Ilustrasi maskot Fora dan Fana sedang mengedukasi warga memisahkan sampah organik dan daur ulang.",
      imageUrl: "/images/fan_page_1.png",
      likes: 12,
      commentsCount: 3,
    },
    {
      id: "example-2",
      user: { name: "Kreator Lestari" },
      title: "Harmoni Alam Tanpa Plastik Sekali Pakai",
      description: "Karya seni visual yang menyuarakan pentingnya gaya hidup zero waste untuk menyelamatkan ekosistem bumi.",
      imageUrl: "/images/fan_page_2.png",
      likes: 19,
      commentsCount: 5,
    },
  ];

  // Baca parameter search dari URL jika ada
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("search");
      if (q) setSearchQuery(q);
    }
  }, []);

  useEffect(() => {
    fetchFanworks();
  }, []);

  const fetchFanworks = async () => {
    try {
      const res = await fetch("/api/fanworks", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && Array.isArray(data.data)) {
          setFanworks(data.data);
        }
      }
    } catch (error) {
      console.warn("Fetch fanworks fallback to static examples:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#66AC6E] mx-auto"></div>
          <p className="text-gray-500 text-sm mt-4 font-medium">Memuat galeri karya komunitas...</p>
        </div>
      </div>
    );
  }

  // Gabungkan contoh dengan data fanworks asli
  const allFanworks = fanworks.length > 0 ? fanworks : exampleFanworks;

  // Filter pencarian
  const filteredFanworks = searchQuery.trim()
    ? allFanworks.filter(
        (item) =>
          (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.user?.name && item.user.name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : allFanworks;

  return (
    <div className="py-4">
      {/* Search Header / Active Filter Info */}
      {searchQuery && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4">
          <div className="flex items-center gap-2.5 text-sm text-[#2D5A27] font-medium">
            <Search size={16} className="text-[#66AC6E]" />
            <span>
              Menampilkan hasil pencarian untuk: <strong className="text-[#66AC6E]">&quot;{searchQuery}&quot;</strong> ({filteredFanworks.length} karya ditemukan)
            </span>
          </div>
          <button
            onClick={() => {
              setSearchQuery("");
              if (typeof window !== "undefined" && window.history) {
                window.history.replaceState(null, "", "/fanwork");
              }
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 bg-white px-3 py-1.5 rounded-xl border border-gray-200 transition shadow-xs"
          >
            <RotateCcw size={13} />
            Reset Pencarian
          </button>
        </div>
      )}

      {filteredFanworks.length === 0 ? (
        <div className="py-16 px-4 text-center bg-white rounded-3xl border border-gray-100 p-8 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-green-50 text-[#66AC6E] flex items-center justify-center mx-auto mb-3">
            <Search size={26} />
          </div>
          <h3 className="text-gray-800 font-bold text-base mb-1">
            Tidak ada karya yang cocok dengan &quot;{searchQuery}&quot;
          </h3>
          <p className="text-gray-400 text-xs sm:text-sm mb-5">
            Coba gunakan kata kunci lain seperti nama maskot atau judul tema.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              if (typeof window !== "undefined" && window.history) {
                window.history.replaceState(null, "", "/fanwork");
              }
            }}
            className="bg-[#66AC6E] text-white px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-green-700 transition shadow-sm"
          >
            Lihat Semua Karya
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredFanworks.map((item) => (
            <CardItem
              key={item.id}
              id={item.id}
              username={item.user?.name || "Sobat Bumi"}
              likes={item._count?.likes ?? item.likes ?? 0}
              commentsCount={item._count?.comments ?? item.commentsCount ?? 0}
              title={item.title}
              description={item.description}
              imageUrl={item.imageUrl}
              createdAt={item.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
