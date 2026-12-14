"use client";
import React, { useState, useEffect } from "react";
import { Heart, MessageCircle, X, Search, RotateCcw, Send, Share2 } from "lucide-react";
import Image from "next/image";
import { auth } from "@/lib/firebase";

async function ensureServerSession() {
  if (!auth?.currentUser) return false;
  try {
    const token = await auth.currentUser.getIdToken(true);
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      credentials: "include",
    });
    return res.ok;
  } catch {
    return false;
  }
}

/* =========================================================================
   CARD ITEM COMPONENT
   ========================================================================= */
function CardItem({
  id,
  username = "Sobat Bumi",
  likes: initialLikes = 0,
  commentsCount: initialCommentsCount = 0,
  initialComments = [],
  title = "Karya Fanwork",
  description = "",
  imageUrl,
  currentUserName = "",
}) {
  const numLikes =
    typeof initialLikes === "number"
      ? initialLikes
      : Array.isArray(initialLikes)
      ? initialLikes.length
      : 0;

  const [likes, setLikes] = useState(numLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [comments, setComments] = useState(Array.isArray(initialComments) ? initialComments : []);
  const [commentsCount, setCommentsCount] = useState(
    Math.max(initialCommentsCount, Array.isArray(initialComments) ? initialComments.length : 0)
  );
  const [newComment, setNewComment] = useState("");
  const [guestName, setGuestName] = useState("");
  const [isSendingComment, setIsSendingComment] = useState(false);
  const [commentNotice, setCommentNotice] = useState("");
  const [copiedShare, setCopiedShare] = useState(false);

  const isNumericId = typeof id === "number" || (!isNaN(Number(id)) && Number(id) > 0);

  // Sync awal: status like & jumlah komentar (dari DB dan fallback localStorage)
  useEffect(() => {
    let active = true;

    try {
      const storedLikes = JSON.parse(localStorage.getItem("bumi_bersih_fanwork_liked_ids") || "[]");
      if (storedLikes.includes(id)) {
        setIsLiked(true);
      }

      const localComments = JSON.parse(
        localStorage.getItem(`bumi_bersih_fanwork_comments_${id}`) || "[]"
      );
      if (localComments.length > 0) {
        const base = Array.isArray(initialComments) ? initialComments : [];
        const baseIds = new Set(base.map((c) => c.id));
        const extra = localComments.filter((c) => !baseIds.has(c.id));
        if (extra.length > 0 && active) {
          const merged = [...extra, ...base];
          setComments(merged);
          setCommentsCount(merged.length);
        }
      }
    } catch {}

    if (isNumericId) {
      fetch(`/api/fanworks/${id}/likes`, { credentials: "include", cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (active && json?.success && json.data) {
            if (typeof json.data.totalLikes === "number") {
              setLikes(json.data.totalLikes);
            }
            if (typeof json.data.isLiked === "boolean") {
              setIsLiked(json.data.isLiked);
            }
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [id, isNumericId, initialComments]);

  // Muat ulang komentar terbaru dari server ketika modal dibuka
  useEffect(() => {
    if (!isCommentOpen || !isNumericId) return;
    let active = true;

    fetch(`/api/fanworks/${id}/comments`, { credentials: "include", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !Array.isArray(json.data)) return;
        let localComments = [];
        try {
          localComments = JSON.parse(
            localStorage.getItem(`bumi_bersih_fanwork_comments_${id}`) || "[]"
          );
        } catch {}

        const serverIds = new Set(json.data.map((c) => c.id));
        const onlyOffline = localComments.filter((c) => !serverIds.has(c.id));
        const merged = [...onlyOffline, ...json.data];
        setComments(merged);
        setCommentsCount(merged.length);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isCommentOpen, id, isNumericId]);

  const updateLocalLikedStorage = (nextLiked) => {
    try {
      const storedIds = JSON.parse(localStorage.getItem("bumi_bersih_fanwork_liked_ids") || "[]");
      const updatedIds = nextLiked
        ? [...new Set([...storedIds, id])]
        : storedIds.filter((item) => item !== id);
      localStorage.setItem("bumi_bersih_fanwork_liked_ids", JSON.stringify(updatedIds));

      // Simpan snapshot kartu lengkap agar halaman /fanwork-liked selalu bisa menampilkannya
      const storedItems = JSON.parse(localStorage.getItem("bumi_bersih_fanwork_liked_items") || "[]");
      let updatedItems = storedItems.filter((item) => item.id !== id);
      if (nextLiked) {
        updatedItems.unshift({
          id,
          title,
          description,
          imageUrl,
          user: { name: username },
          _count: { likes: likes + 1, comments: commentsCount },
          comments,
        });
      }
      localStorage.setItem("bumi_bersih_fanwork_liked_items", JSON.stringify(updatedItems));
    } catch {}
  };

  // Toggle Like (Real-time UI + Database Prisma + Snapshot Local)
  const toggleLike = async (e) => {
    if (e) e.stopPropagation();

    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikes((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));
    updateLocalLikedStorage(nextLiked);

    if (isNumericId) {
      try {
        const sendLike = () =>
          fetch(`/api/fanworks/${id}/likes`, {
            method: nextLiked ? "POST" : "DELETE",
            credentials: "include",
          });

        let res = await sendLike();
        if (res.status === 401 && auth?.currentUser) {
          const synced = await ensureServerSession();
          if (synced) res = await sendLike();
        }

        if (res.ok) {
          const json = await res.json();
          if (json?.success && json.data) {
            setLikes(json.data.totalLikes);
            setIsLiked(json.data.isLiked);
          }
        }
      } catch (err) {
        console.warn("Sinkronisasi like server notice:", err);
      }
    }
  };

  // Submit Komentar (Update instan UI + Simpan ke DB Prisma tanpa duplikat)
  const handleSendComment = async (e) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content || isSendingComment) return;

    setIsSendingComment(true);
    setCommentNotice("");

    const author = currentUserName || guestName.trim() || "Sobat Bumi";
    const tempId = `temp-${Date.now()}`;
    const optimisticComment = {
      id: tempId,
      content,
      user: { name: author },
      createdAt: new Date().toISOString(),
    };

    // Tampilkan langsung di daftar komentar tanpa menunggu
    setComments((prev) => [optimisticComment, ...prev]);
    setCommentsCount((prev) => prev + 1);
    setNewComment("");

    let savedToServer = false;

    if (isNumericId) {
      try {
        const postComment = () =>
          fetch(`/api/fanworks/${id}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content }),
            credentials: "include",
          });

        let res = await postComment();
        if (res.status === 401 && auth?.currentUser) {
          const synced = await ensureServerSession();
          if (synced) res = await postComment();
        }

        if (res.ok) {
          const json = await res.json();
          if (json?.success && json.data) {
            savedToServer = true;
            // Ganti komentar sementara dengan komentar asli dari database (anti-duplikat)
            setComments((prev) =>
              prev.map((c) => (c.id === tempId ? json.data : c))
            );
          }
        }
      } catch (err) {
        console.warn("Comment server post fallback to local:", err);
      }
    }

    if (!savedToServer) {
      try {
        const savedKey = `bumi_bersih_fanwork_comments_${id}`;
        const existing = JSON.parse(localStorage.getItem(savedKey) || "[]");
        localStorage.setItem(savedKey, JSON.stringify([optimisticComment, ...existing]));
        setCommentNotice("Komentar ditampilkan langsung (masuk akun untuk sinkron ke server).");
      } catch {}
    }

    setIsSendingComment(false);
  };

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
      <div className="bg-white rounded-3xl border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
        <div
          onClick={() => setIsZoomOpen(true)}
          className="relative aspect-[4/3] w-full bg-gray-100 overflow-hidden cursor-pointer"
        >
          <Image
            src={safeImgSrc}
            alt={title || "Karya Fanwork"}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgError(true)}
            unoptimized={
              typeof safeImgSrc === "string" &&
              (safeImgSrc.startsWith("http") ||
                safeImgSrc.startsWith("data:") ||
                safeImgSrc.endsWith(".svg"))
            }
          />
          <div className="absolute top-3 left-3 bg-[#66AC6E] text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
            Karya Fanwork
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-8 h-8 rounded-full bg-[#66AC6E] text-white flex items-center justify-center font-bold text-xs shrink-0">
                {username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-800 truncate">{username}</p>
                <p className="text-[10px] text-gray-400">Kreator Komunitas</p>
              </div>
            </div>

            <h3 className="font-bold text-lg text-gray-900 group-hover:text-[#66AC6E] transition-colors line-clamp-1 mb-2">
              {title}
            </h3>
            <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed mb-4">
              {description || "Karya seni terinspirasi dari maskot Bumi Bersih."}
            </p>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 ${
                isLiked
                  ? "bg-rose-50 text-rose-600 font-bold"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
              title={isLiked ? "Hapus suka" : "Suka karya ini"}
            >
              <Heart
                size={17}
                className={`transition-all duration-200 ${
                  isLiked ? "fill-rose-500 text-rose-500 scale-110" : "text-gray-400 hover:text-rose-400"
                }`}
              />
              <span>{likes}</span>
            </button>

            <button
              onClick={() => setIsCommentOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 hover:bg-green-50 hover:text-[#66AC6E] text-gray-600 transition active:scale-95 flex-1 justify-center"
              title="Beri komentar"
            >
              <MessageCircle size={17} className="text-[#66AC6E]" />
              <span>{commentsCount > 0 ? `${commentsCount} Komentar` : "Komentar"}</span>
            </button>

            <button
              onClick={handleShare}
              className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-[#66AC6E] transition active:scale-95"
              title={copiedShare ? "Link tersalin!" : "Salin link karya"}
            >
              <Share2 size={16} />
            </button>
          </div>

          {copiedShare && (
            <div className="mt-2 text-center text-[11px] font-semibold text-[#66AC6E] bg-green-50 py-1 rounded-lg">
              Tautan karya disalin!
            </div>
          )}
        </div>
      </div>

      {/* MODAL ZOOM GAMBAR */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div>
                <h3 className="font-bold text-gray-900 text-base">{title}</h3>
                <p className="text-xs text-gray-400">Karya oleh {username}</p>
              </div>
              <button
                onClick={() => setIsZoomOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 bg-neutral-900 flex items-center justify-center overflow-auto p-4 min-h-[300px]">
              <Image
                src={safeImgSrc}
                alt={title || "Karya Fanwork"}
                width={1200}
                height={900}
                className="rounded-xl object-contain max-h-[65vh] w-auto mx-auto shadow-md"
                unoptimized
              />
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <p className="text-xs sm:text-sm text-gray-600 max-w-xl">
                {description || "Karya seni terinspirasi dari maskot Bumi Bersih."}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleLike}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition shadow-sm ${
                    isLiked
                      ? "bg-rose-500 text-white hover:bg-rose-600"
                      : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}
                >
                  <Heart size={14} className={isLiked ? "fill-white" : ""} />
                  <span>{likes} Suka</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KOMENTAR INSTAN */}
      {isCommentOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setIsCommentOpen(false)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div>
                <h3 className="font-bold text-base text-gray-900">Komentar & Apresiasi</h3>
                <p className="text-xs text-gray-500 line-clamp-1">{title}</p>
              </div>
              <button
                onClick={() => setIsCommentOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3 bg-gray-50/50">
              {comments.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-xs font-semibold text-gray-600">Belum ada komentar</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Jadilah yang pertama menuliskan apresiasi untuk karya ini!
                  </p>
                </div>
              ) : (
                comments.map((c, index) => (
                  <div
                    key={c.id || index}
                    className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-gray-800">
                        {c.user?.name || c.userName || "Sobat Bumi"}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString("id-ID") : "Baru saja"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed break-words">
                      {c.content || c.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendComment} className="p-3 border-t border-gray-100 bg-white space-y-2 shrink-0">
              {commentNotice && (
                <p className="text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  {commentNotice}
                </p>
              )}
              {!currentUserName && (
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Nama kamu (opsional)"
                  className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 outline-none focus:ring-1 focus:ring-[#66AC6E]"
                />
              )}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Tulis komentar kreasi..."
                  className="flex-1 text-xs bg-gray-50 border border-gray-200 rounded-full px-3.5 py-2 outline-none focus:ring-2 focus:ring-[#66AC6E] focus:bg-white transition"
                  maxLength={500}
                />
                <button
                  type="submit"
                  disabled={!newComment.trim() || isSendingComment}
                  className="w-8 h-8 rounded-full bg-[#66AC6E] hover:bg-green-700 disabled:opacity-40 text-white flex items-center justify-center transition shadow-sm active:scale-95 shrink-0"
                  title="Kirim Komentar"
                >
                  <Send size={14} />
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
   GRID KUMPULAN FANWORK
   ========================================================================= */
export default function QuizCard({ refreshKey = 0 }) {
  const [fanworks, setFanworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentUserName, setCurrentUserName] = useState("");

  const exampleFanworks = [
    {
      id: "example-1",
      user: { name: "Sobat Bumi Hijau" },
      title: "Flora & Fana: Pahlawan Pemilah Sampah",
      description:
        "Ilustrasi maskot Fora dan Fana sedang mengedukasi warga memisahkan sampah organik dan daur ulang.",
      imageUrl: "/images/fan_page_1.png",
      likes: 0,
      comments: [],
    },
    {
      id: "example-2",
      user: { name: "Kreator Lestari" },
      title: "Harmoni Alam Tanpa Plastik Sekali Pakai",
      description:
        "Karya seni visual yang menyuarakan pentingnya gaya hidup zero waste untuk menyelamatkan ekosistem bumi.",
      imageUrl: "/images/fan_page_2.png",
      likes: 0,
      comments: [],
    },
  ];

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("search");
      if (q) setSearchQuery(q);
    }

    // Muat info user yang sedang login sekali di induk
    fetch("/api/user/me", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (u?.name) setCurrentUserName(u.name);
        else if (auth?.currentUser?.displayName) setCurrentUserName(auth.currentUser.displayName);
      })
      .catch(() => {
        if (auth?.currentUser?.displayName) setCurrentUserName(auth.currentUser.displayName);
      });
  }, []);

  useEffect(() => {
    fetchFanworks();
  }, [refreshKey]);

  const fetchFanworks = async () => {
    try {
      const res = await fetch("/api/fanworks", { cache: "no-store" });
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

  const allFanworks = fanworks.length > 0 ? fanworks : exampleFanworks;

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
      {searchQuery && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 bg-green-50 border border-green-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-sm text-[#2D5A27] font-medium">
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
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 bg-white px-3 py-1.5 rounded-xl border border-gray-200 transition"
          >
            <RotateCcw size={13} />
            Reset Pencarian
          </button>
        </div>
      )}

      {filteredFanworks.length === 0 ? (
        <div className="py-16 px-4 text-center bg-white rounded-3xl border border-gray-100 p-8">
          <div className="w-12 h-12 rounded-2xl bg-green-50 text-[#66AC6E] flex items-center justify-center mx-auto mb-3">
            <Search size={22} />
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
            className="bg-[#66AC6E] text-white px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-green-700 transition"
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
              commentsCount={item._count?.comments ?? item.comments?.length ?? 0}
              initialComments={item.comments || []}
              title={item.title}
              description={item.description}
              imageUrl={item.imageUrl}
              currentUserName={currentUserName}
            />
          ))}
        </div>
      )}
    </div>
  );
}
