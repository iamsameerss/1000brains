import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * An admin-provided image filling its (relatively positioned) parent.
 * `unoptimized` serves the URL as-is, so images from any host work
 * (Vercel Blob uploads, WordPress media, pasted links).
 */
export default function CoverImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className={cn("object-cover", className)}
    />
  );
}
