"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Upload } from "lucide-react";
import { optimizeImageForUpload } from "@/lib/imageUpload";

export default function EditFanworkModal({ fanwork, onClose, onSuccess }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [isAgree, setIsAgree] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (fanwork) {
      setTitle(fanwork.title || "");
      setDescription(fanwork.description || "");
      setImagePreview(fanwork.imageUrl || "");
    }
  }, [fanwork]);

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { file: optimizedFile, dataUrl } = await optimizeImageForUpload(file, 1400, 0.82);
      setNewImage(optimizedFile);
      setImagePreview(dataUrl);
    } catch (err) {
      alert(err.message || "Gagal memproses gambar");
    }
  };

  const handleRemoveImage = () => {
    setImagePreview("");
    setNewImage(null);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      alert("Judul dan deskripsi harus diisi!");
      return;
    }

    if (!isAgree) {
      alert("Anda harus menyetujui syarat dan ketentuan!");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());

      if (newImage) {
        formData.append("image", newImage);
      }

      const res = await fetch(`/api/fanworks?id=${fanwork.id}`, {
        method: "PUT",
        body: formData,
        credentials: "include",
      });

      const data = await res.json();

      if (data.success) {
        alert("Karya berhasil diupdate!");
        onSuccess();
        onClose();
      } else {
        alert(data.message || "Gagal update karya");
      }
    } catch (error) {
      console.error("Edit error:", error);
      alert("Terjadi kesalahan saat mengupdate karya");
    } finally {
      setLoading(false);
    }
  };

  const isDataOrExternalUrl =
    typeof imagePreview === "string" &&
    (imagePreview.startsWith("data:") || imagePreview.startsWith("http"));

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[#6EAD75] w-full max-w-2xl rounded-3xl shadow-xl p-6 sm:p-10 max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white rounded-full p-2 hover:bg-gray-100 transition"
        >
          <X size={24} className="text-[#6EAD75]" />
        </button>

        <h1 className="text-center text-3xl sm:text-4xl font-bold text-white mb-8">
          Edit <span className="text-[#E3B214]">Fanwork</span>
        </h1>

        <div className="space-y-5">
          <div>
            <label className="text-sm font-semibold text-white">Judul fanwork:</label>
            <input
              type="text"
              className="mt-2 w-full px-4 py-3 rounded-lg bg-white text-gray-800 outline-none focus:ring-2 focus:ring-[#E3B214]"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masukkan judul..."
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-white">Deskripsi fanwork:</label>
            <textarea
              className="mt-2 w-full px-4 py-3 h-32 rounded-lg bg-white text-gray-800 outline-none resize-none focus:ring-2 focus:ring-[#E3B214]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tulis deskripsi..."
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-white">Gambar fanwork:</label>
            <p className="text-xs text-white/85 mt-1">
              Ukuran gambar maksimal 20MB (JPG, PNG, GIF, atau WEBP).
            </p>

            <div className="mt-3 relative border-2 border-dashed border-white rounded-xl bg-white/20 overflow-hidden">
              {imagePreview ? (
                <div className="relative w-full h-64">
                  {isDataOrExternalUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  )}

                  <button
                    onClick={handleRemoveImage}
                    type="button"
                    className="absolute top-3 right-3 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition shadow-lg z-10"
                  >
                    <X size={20} />
                  </button>

                  <label className="absolute bottom-3 right-3 cursor-pointer bg-white rounded-full p-2.5 hover:bg-gray-100 transition shadow-lg z-10 text-[#66AC6E]">
                    <Upload size={20} />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
              ) : (
                <div className="relative w-full h-64 flex flex-col items-center justify-center">
                  <p className="text-white/80 mb-4 text-sm">Tidak ada gambar</p>

                  <label className="cursor-pointer bg-white rounded-full p-3 hover:bg-gray-100 transition shadow-lg text-[#66AC6E]">
                    <Upload size={26} />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={isAgree}
              onChange={() => setIsAgree(!isAgree)}
              className="mt-1 w-4 h-4 accent-[#E3B214]"
            />
            <p className="text-xs text-white leading-relaxed">
              Dengan melanjutkan, anda setuju dengan Kebijakan Publikasi serta{" "}
              <span className="underline cursor-pointer">Syarat dan Ketentuan</span> kami.
            </p>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-semibold py-3 rounded-lg transition shadow-md"
            >
              Batal
            </button>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 bg-[#E3B214] hover:bg-[#c99b0f] text-white font-semibold py-3 rounded-lg transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Menyimpan..." : "Konfirmasi Perubahan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
