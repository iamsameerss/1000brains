"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Bone } from "@/components/ui/skeleton";

/**
 * An admin-provided image filling its (relatively positioned) parent, with a
 * skeleton behind it until it has loaded. The picture itself is never hidden,
 * so it still shows if scripts fail.
 * `unoptimized` serves the URL as-is, so images from any host work
 * (Vercel Blob uploads, WordPress media, pasted links).
 */
export default function CoverImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && <Bone className="absolute inset-0 rounded-none" />}
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn("object-cover", className)}
      />
    </>
  );
}
