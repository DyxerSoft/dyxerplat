import { AppError } from "@/server/common/AppError";
import { MAX_CAROUSEL_IMAGE_BYTES, type CarouselImageUpload } from "@/lib/carousel/content";

/** Match the actual supported binary format, not only the filename or supplied MIME. */
export function decodeCarouselImage(upload: CarouselImageUpload): Buffer {
  const data = Buffer.from(upload.dataBase64, "base64");
  if (!data.length || data.length > MAX_CAROUSEL_IMAGE_BYTES || data.toString("base64") !== upload.dataBase64) {
    throw new AppError("La imagen no es válida o supera 1,5 MB.", 422, "CAROUSEL_IMAGE_INVALID");
  }
  const isJpeg = data.length >= 4 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff && data.at(-2) === 0xff && data.at(-1) === 0xd9;
  const isPng = data.length >= 24 && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && data.subarray(12, 16).toString() === "IHDR";
  const isWebp = data.length >= 16 && data.subarray(0, 4).toString() === "RIFF" && data.subarray(8, 12).toString() === "WEBP" && ["VP8 ", "VP8L", "VP8X"].includes(data.subarray(12, 16).toString());
  if ((upload.mimeType === "image/jpeg" && isJpeg) || (upload.mimeType === "image/png" && isPng) || (upload.mimeType === "image/webp" && isWebp)) return data;
  throw new AppError("El archivo debe ser una imagen JPG, PNG o WebP válida.", 422, "CAROUSEL_IMAGE_INVALID");
}

