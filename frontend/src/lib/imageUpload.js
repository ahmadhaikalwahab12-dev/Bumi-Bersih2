/**
 * Kompresi gambar di sisi browser menggunakan Canvas agar:
 * 1. User tetap bisa memilih foto berukuran besar hingga 20 MB.
 * 2. Ukuran hasil upload ringkas (< 1 MB) sehingga lolos batas payload Vercel (4.5 MB) dan render cepat tanpa lag.
 */
export async function optimizeImageForUpload(file, maxDimension = 1400, quality = 0.82) {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
  if (!file || !allowedTypes.includes(file.type.toLowerCase())) {
    throw new Error("Format tidak didukung. Gunakan JPG, PNG, GIF, atau WEBP.");
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error("Ukuran file maksimal 20MB.");
  }

  // Biarkan GIF animasi jika ukurannya sudah kecil (< 2.5 MB)
  if (file.type === "image/gif" && file.size <= 2.5 * 1024 * 1024) {
    const dataUrl = await fileToDataUrl(file);
    return { file, dataUrl };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = (event) => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("File gambar rusak atau tidak valid."));
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          // Gunakan JPEG terkompresi agar ukuran payload sangat ringan (~150KB-450KB)
          const outputType = file.type === "image/webp" ? "image/webp" : "image/jpeg";
          const dataUrl = canvas.toDataURL(outputType, quality);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve({ file, dataUrl });
                return;
              }
              const ext = outputType === "image/webp" ? "webp" : "jpg";
              const baseName = file.name.replace(/\.[^/.]+$/, "");
              const compressedFile = new File([blob], `${baseName}.${ext}`, {
                type: outputType,
                lastModified: Date.now(),
              });
              resolve({ file: compressedFile, dataUrl });
            },
            outputType,
            quality
          );
        } catch (err) {
          reject(err);
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
