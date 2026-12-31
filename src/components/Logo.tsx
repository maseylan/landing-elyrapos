import Image from "next/image";

/** Lambang dan nama dari berkas logo. Nama studionya menempati slogan di berkas itu, yang terlalu kecil untuk dibaca. */
export default function Logo({ width, terang, priority }: { width: number; terang?: boolean; priority?: boolean }) {
  return (
    <span className="relative block" style={{ width }}>
      <Image src="logo" alt="Elyra POS" width={width} height={Math.round(width * 0.294)} priority={priority} className={`logo-saja transition-[filter] duration-300 ${terang ? "brightness-0 invert" : ""}`} />
      <span className={`absolute top-[74%] left-[35%] text-[11px] leading-none font-medium whitespace-nowrap transition-colors duration-300 ${terang ? "text-[#fff4e2]" : "text-ink"}`}>by EylanStudio</span>
    </span>
  );
}
