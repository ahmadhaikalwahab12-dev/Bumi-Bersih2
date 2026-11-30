"use client";
import { useState, useEffect } from "react";
import { Heart, MessageCircle, X, Search, RotateCcw } from "lucide-react";
import Image from "next/image";

/* CARD COMPONENT */
function CardItem({
  id,
  username = "User",
  likes: initialLikes = 0,
  title = "Karya Fanwork",
  description = "",
  imageUrl,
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
  const [comment, setComment] = useState("");
  const [imgError, setImgError] = useState(false);

  // Periksa status like awal dari server jika ID numerik
  useEffect(() => {
    if (typeof id === "number" || (!isNaN(Number(id)) && Number(id) > 0)) {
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
  }, [id]);

  const toggleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);

    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikes((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    // Jika fanwork ada di database, kirim request ke API
    if (typeof id === "number" || (!isNaN(Number(id)) && Number(id) > 0)) {
      try {
        await fetch(`/api/fanworks/${id}/likes`, {
          method: nextLiked ? "POST" : "DELETE",
          credentials: "include",
        });
      } catch (err) {
        console.error("Gagal simpan like:", err);
      }
    }
    setIsLiking(false);
  };

  // Safe image path
  const safeImgSrc = imgError || !imageUrl ? "/images/img_plc.svg" : imageUrl;

  return (
    <>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col justify-between">
        {/* HEADER */}
        <div>
          <div className="bg-[#66AC6E] text-white px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 border border-white/40 rounded-full flex items-center justify-center font-bold text-xs">
                {username.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium text-sm sm:text-base line-clamp-1">{username}</span>
            </div>
            <button
              onClick={toggleLike}
              className="flex items-center gap-1.5 hover:scale-110 transition-transform bg-black/10 px-2.5 py-1 rounded-full text-xs font-semibold"
            >
              <span>{likes}</span>
              <Heart
                className={`w-4 h-4 ${
                  isLiked ? "fill-red-400 text-red-400" : "text-white"
                }`}
              />
            </button>
          </div>

          {/* IMAGE - RESPONSIVE W & H */}
          <div
            onClick={() => setIsZoomOpen(true)}
            className="w-full h-[240px] sm:h-[280px] bg-gray-50 cursor-pointer relative overflow-hidden group"
          >
            <Image
              src={safeImgSrc}
              alt={title || "Karya Fanwork"}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImgError(true)}
              unoptimized={typeof safeImgSrc === "string" && (safeImgSrc.startsWith("http") || safeImgSrc.endsWith(".svg"))}
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium">
              🔍 Klik untuk memperbesar
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg mb-2 line-clamp-1 text-gray-800">{title}</h3>
            <p className="text-gray-600 text-sm line-clamp-2 mb-4 leading-relaxed">
              {description || "Karya seni terinspirasi dari maskot Bumi Bersih."}
            </p>
          </div>
          <button
            onClick={() => setIsCommentOpen(true)}
            className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl py-2.5 flex items-center justify-center gap-2 text-gray-700 font-medium text-sm transition"
          >
            <MessageCircle className="w-4 h-4 text-[#66AC6E]" />
            Komentar
          </button>
        </div>
      </div>

      {/* ZOOM MODAL */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setIsZoomOpen(false)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-4 overflow-hidden shadow-2xl">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomOpen(false);
              }}
              className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full p-2 z-10 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-h-[75vh] flex items-center justify-center overflow-hidden rounded-lg">
              <Image
                src={safeImgSrc}
                alt={title || "Karya Fanwork"}
                width={800}
                height={600}
                className="rounded-lg object-contain max-h-[75vh] w-auto mx-auto"
                unoptimized={typeof safeImgSrc === "string" && (safeImgSrc.startsWith("http") || safeImgSrc.endsWith(".svg"))}
              />
            </div>
            <div className="mt-3 text-center">
              <h4 className="font-bold text-gray-900 text-base">{title}</h4>
              <p className="text-gray-500 text-xs mt-1">Oleh {username}</p>
            </div>
          </div>
        </div>
      )}

      {/* COMMENT MODAL */}
      {isCommentOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-gray-800">Tulis Komentar</h3>
                <p className="text-xs text-gray-500 mt-0.5">{title}</p>
              </div>
              <button onClick={() => setIsCommentOpen(false)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <textarea
                className="w-full border border-gray-200 rounded-xl p-3 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[#66AC6E] text-sm text-gray-700"
                placeholder="Berikan apresiasi atau komentar untuk karya ini..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <div className="p-5 flex justify-end gap-3 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => setIsCommentOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
              >
                Batal
              </button>
              <button
                className="bg-[#66AC6E] hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition shadow-md"
                onClick={() => {
                  setComment("");
                  setIsCommentOpen(false);
                }}
              >
                Kirim
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* GRID (DEFAULT EXPORT) */
export default function QuizCard() {
  const [fanworks, setFanworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Contoh Fanwork Data (Safe Clean Paths)
  const exampleFanworks = [
    {
      id: "example-1",
      user: { name: "Demo User" },
      title: "Flora Pendaur Ulang Handal",
      description: "Flora sedang mendaur ulang berbagai barang bekas untuk mengubahnya menjadi karya yang lebih berguna.",
      imageUrl: "/images/fan_page_1.png",
    },
    {
      id: "example-2",
      user: { name: "Demo User" },
      title: "Trash is Bad, Bad is Trash",
      description: "Karya yang menggambarkan pentingnya menjaga kebersihan lingkungan dan dampak buruk dari sampah yang tidak dikelola dengan baik.",
      imageUrl: "/images/fan_page_2.png",
    },
  ];

  // Listen to search query from URL parameter (safe for SSR)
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
      <div className="py-12 px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#66AC6E] mx-auto"></div>
          <p className="text-gray-500 text-sm mt-3">Memuat galeri fanwork...</p>
        </div>
      </div>
    );
  }

  // Gabungkan contoh fanwork dengan data dari API
  const allFanworks = [...exampleFanworks, ...fanworks];

  // Filter berdasarkan search query jika ada
  const filteredFanworks = searchQuery.trim()
    ? allFanworks.filter(
        (item) =>
          (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.user?.name && item.user.name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : allFanworks;

  return (
    <div className="py-6 px-4">
      {/* Search Header / Active Filter Info */}
      {searchQuery && (
        <div className="max-w-7xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 bg-green-50 border border-green-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-sm text-[#2D5A27] font-medium">
            <Search size={16} />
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
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 transition"
          >
            <RotateCcw size={13} />
            Reset Pencarian
          </button>
        </div>
      )}

      {filteredFanworks.length === 0 ? (
        <div className="py-16 px-4 text-center">
          <div className="text-4xl mb-3">🎨</div>
          <p className="text-gray-700 font-semibold mb-1">
            Tidak ada karya yang cocok dengan &quot;{searchQuery}&quot;
          </p>
          <p className="text-gray-400 text-sm mb-4">
            Coba gunakan kata kunci lain atau reset pencarian.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              if (typeof window !== "undefined" && window.history) {
                window.history.replaceState(null, "", "/fanwork");
              }
            }}
            className="bg-[#66AC6E] text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-green-700 transition"
          >
            Lihat Semua Fanwork
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {filteredFanworks.map((item) => (
            <CardItem
              key={item.id}
              id={item.id}
              username={item.user?.name || "User"}
              likes={item._count?.likes ?? item.likes ?? 0}
              title={item.title}
              description={item.description}
              imageUrl={item.imageUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
