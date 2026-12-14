"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, User, X } from "lucide-react";
import { auth } from "@/lib/firebase";

export default function FanworkLiked() {
  const [expandedCards, setExpandedCards] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [likedWorks, setLikedWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailWork, setDetailWork] = useState(null);

  useEffect(() => {
    fetchLikedFanworks();
  }, []);

  const fetchLikedFanworks = async () => {
    let serverWorks = [];
    try {
      let res = await fetch(`/api/fanworks?filter=liked`, {
        cache: "no-store",
        credentials: "include",
      });

      if (res.status === 401 && auth?.currentUser) {
        try {
          const token = await auth.currentUser.getIdToken(true);
          const syncRes = await fetch("/api/auth/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
            credentials: "include",
          });
          if (syncRes.ok) {
            res = await fetch(`/api/fanworks?filter=liked`, {
              cache: "no-store",
              credentials: "include",
            });
          }
        } catch {}
      }

      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          serverWorks = data.data;
        }
      }
    } catch (error) {
      console.error("Gagal mengambil liked fanworks:", error);
    }

    // Gabungkan dengan karya yang disimpan lokal (untuk user/offline fallback)
    let localWorks = [];
    try {
      const saved = JSON.parse(localStorage.getItem("bumi_bersih_fanwork_liked_items") || "[]");
      if (Array.isArray(saved)) localWorks = saved;
    } catch {}

    const merged = [...serverWorks];
    const seenIds = new Set(serverWorks.map((w) => String(w.id)));
    for (const item of localWorks) {
      if (!seenIds.has(String(item.id))) {
        seenIds.add(String(item.id));
        merged.push(item);
      }
    }

    setLikedWorks(merged);
    setLoading(false);
  };

  const toggleExpand = (id) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCommentChange = (id, value) => {
    setCommentInputs((prev) => ({ ...prev, [id]: value }));
  };

  const handlePostComment = async (fanworkId) => {
    const commentText = commentInputs[fanworkId]?.trim();
    if (!commentText) return;

    const isNumericId = typeof fanworkId === "number" || (!isNaN(Number(fanworkId)) && Number(fanworkId) > 0);
    const optimistic = {
      id: `temp-${Date.now()}`,
      content: commentText,
      user: { name: auth?.currentUser?.displayName || "Anda" },
      createdAt: new Date().toISOString(),
    };

    // Update UI langsung
    setCommentInputs((prev) => ({ ...prev, [fanworkId]: "" }));
    setLikedWorks((prev) =>
      prev.map((w) =>
        w.id === fanworkId ? { ...w, comments: [optimistic, ...(w.comments || [])] } : w
      )
    );

    if (isNumericId) {
      try {
        const res = await fetch(`/api/fanworks/${fanworkId}/comments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ content: commentText }),
        });
        const json = await res.json();
        if (json.success && json.data) {
          setLikedWorks((prev) =>
            prev.map((w) =>
              w.id === fanworkId
                ? {
                    ...w,
                    comments: (w.comments || []).map((c) =>
                      c.id === optimistic.id ? json.data : c
                    ),
                  }
                : w
            )
          );
        }
      } catch (error) {
        console.error("Post comment error:", error);
      }
    }
  };

  const handleUnlike = async (fanworkId) => {
    if (!window.confirm("Apakah Anda yakin ingin unlike karya ini?")) return;

    setLikedWorks((prev) => prev.filter((work) => work.id !== fanworkId));

    // Bersihkan dari localStorage
    try {
      const ids = JSON.parse(localStorage.getItem("bumi_bersih_fanwork_liked_ids") || "[]").filter(
        (id) => String(id) !== String(fanworkId)
      );
      localStorage.setItem("bumi_bersih_fanwork_liked_ids", JSON.stringify(ids));

      const items = JSON.parse(localStorage.getItem("bumi_bersih_fanwork_liked_items") || "[]").filter(
        (item) => String(item.id) !== String(fanworkId)
      );
      localStorage.setItem("bumi_bersih_fanwork_liked_items", JSON.stringify(items));
    } catch {}

    const isNumericId = typeof fanworkId === "number" || (!isNaN(Number(fanworkId)) && Number(fanworkId) > 0);
    if (isNumericId) {
      try {
        await fetch(`/api/fanworks/${fanworkId}/likes`, {
          method: "DELETE",
          credentials: "include",
        });
      } catch (error) {
        console.error("Unlike error:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#66AC6E] mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-[#66AC6E]">Memuat karya yang disukai...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="flex pt-20">
        <div className="hidden lg:block w-64 p-6">
          <div className="bg-white border-4 border-[#66AC6E] rounded-3xl p-6 sticky top-24 shadow-lg">
            <ul className="space-y-3">
              <li>
                <Link href="/edit-profile" className="block px-4 py-3 rounded-xl text-[#66AC6E] hover:bg-green-50 font-medium transition-all duration-200">
                  Edit Profile
                </Link>
              </li>
              <li>
                <Link href="/manage-fanwork" className="block px-4 py-3 rounded-xl text-[#66AC6E] hover:bg-green-50 font-medium transition-all duration-200">
                  Manage Fanwork
                </Link>
              </li>
              <li>
                <Link href="/fanwork-liked" className="block px-4 py-3 rounded-xl bg-[#66AC6E] text-white font-medium shadow-md">
                  Liked Fanwork
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex-1 px-6 pb-16">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-[#66AC6E] mb-8">Karya yang Disukai</h1>

            {likedWorks.length === 0 ? (
              <div className="text-center py-20">
                <Heart className="mx-auto mb-4 text-gray-300" size={64} />
                <h3 className="text-xl font-bold text-gray-600 mb-2">Belum ada karya yang disukai</h3>
                <p className="text-gray-500 mb-6">Mulai jelajahi dan like karya favorit Anda!</p>
                <Link href="/fanwork">
                  <button className="bg-[#E3B214] hover:bg-yellow-500 text-white px-8 py-3 rounded-lg font-bold transition">
                    Jelajahi Fanwork
                  </button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {likedWorks.map((work) => {
                  const descText = work.description || "";
                  return (
                    <div key={work.id} className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-xl transition border border-gray-100">
                      <div className="bg-[#66AC6E] px-5 py-3 flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                            <User size={16} className="text-[#66AC6E]" />
                          </div>
                          <h2 className="font-semibold text-white text-sm">{work.user?.name || "Sobat Bumi"}</h2>
                        </div>
                        <div className="flex items-center space-x-2 text-white font-semibold text-sm">
                          <span>{work._count?.likes || 1}</span>
                          <Heart className="fill-current" size={18} />
                        </div>
                      </div>

                      <div
                        onClick={() => setDetailWork(work)}
                        className="relative w-full h-[296px] bg-gray-100 overflow-hidden cursor-pointer"
                      >
                        {work.imageUrl ? (
                          <Image
                            src={work.imageUrl}
                            alt={work.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 50vw"
                            unoptimized
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <p className="text-sm text-gray-400">Image Placeholder</p>
                          </div>
                        )}
                      </div>

                      <div className="p-5">
                        <h3 className="text-lg font-bold text-[#66AC6E] mb-2">{work.title}</h3>

                        <p className="text-gray-600 text-sm leading-relaxed mb-2">
                          {expandedCards[work.id]
                            ? descText
                            : descText.length > 100
                            ? `${descText.substring(0, 100)}...`
                            : descText}
                        </p>

                        <button
                          onClick={() => toggleExpand(work.id)}
                          className="text-[#66AC6E] font-semibold text-sm flex items-center space-x-1 hover:underline mb-3"
                        >
                          <span>{expandedCards[work.id] ? "Tutup Komentar" : `Lihat & Tulis Komentar (${work.comments?.length || 0})`}</span>
                          <span>{expandedCards[work.id] ? "▴" : "▾"}</span>
                        </button>

                        {expandedCards[work.id] && (
                          <div className="mb-4 pt-4 border-t border-gray-200">
                            {work.comments && work.comments.length > 0 && (
                              <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                                {work.comments.map((comment) => (
                                  <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <div className="w-5 h-5 bg-[#66AC6E] rounded-full flex items-center justify-center">
                                        <User size={10} className="text-white" />
                                      </div>
                                      <span className="text-xs font-semibold text-gray-700">{comment.user?.name || "User"}</span>
                                    </div>
                                    <p className="text-sm text-gray-700 pl-7">{comment.content}</p>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                placeholder="Ketik komentar..."
                                value={commentInputs[work.id] || ""}
                                onChange={(e) => handleCommentChange(work.id, e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handlePostComment(work.id)}
                                className="flex-1 py-2 px-3 border-2 border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#66AC6E] transition"
                              />
                              <button
                                onClick={() => handlePostComment(work.id)}
                                className="bg-[#E3B214] hover:bg-yellow-500 text-white px-4 py-2 rounded-lg font-semibold text-sm transition shadow-md"
                              >
                                Post
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-3 mt-4">
                          <button
                            onClick={() => handleUnlike(work.id)}
                            className="bg-[#E85D75] hover:bg-red-600 text-white py-3 px-6 rounded-xl font-semibold transition shadow-md"
                          >
                            Unlike
                          </button>
                          <button
                            onClick={() => setDetailWork(work)}
                            className="flex-1 bg-[#E3B214] hover:bg-yellow-500 text-white py-3 rounded-xl font-semibold transition shadow-md"
                          >
                            Lihat Detail
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL DETAIL KARYA */}
      {detailWork && (
        <div
          className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setDetailWork(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{detailWork.title}</h3>
                <p className="text-xs text-gray-500">Oleh {detailWork.user?.name || "Sobat Bumi"}</p>
              </div>
              <button
                onClick={() => setDetailWork(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X size={20} />
              </button>
            </div>
            <div className="bg-neutral-900 flex items-center justify-center p-4 overflow-auto">
              <Image
                src={detailWork.imageUrl || "/images/img_plc.svg"}
                alt={detailWork.title}
                width={1000}
                height={750}
                className="rounded-xl object-contain max-h-[60vh] w-auto"
                unoptimized
              />
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <p className="text-sm text-gray-700 leading-relaxed">{detailWork.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
