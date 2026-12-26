export const CDN = "https://img.elyrapos.my.id/v1";

// Tiap gambar di R2 punya ukuran 160, 320, 640, 1080, dan 1920 (lihat next.config.ts)
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return `${CDN}/${src}-${width}.avif`;
}
