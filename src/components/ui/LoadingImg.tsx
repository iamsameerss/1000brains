"use client";

import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import { Bone } from "@/components/ui/skeleton";

/**
 * A picture shown at its own shape, with a skeleton holding its place until it
 * has loaded (so the layout does not collapse to nothing meanwhile).
 */
export default function LoadingImg({
  className,
  wrapperClassName,
  minHeight = "min-h-56",
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement> & { wrapperClassName?: string; minHeight?: string }) {
  const [loaded, setLoaded] = useState(false);
  // An image already in the browser's cache can finish before React hydrates.
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setLoaded(true);
  }, []);
  return (
    <span className={cn("relative block", !loaded && minHeight, wrapperClassName)}>
      {!loaded && <Bone className="absolute inset-0 rounded-[inherit]" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- admin images from any host, shown at their own shape */}
      <img ref={ref} alt="" {...props} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)} className={cn("relative", className)} />
    </span>
  );
}
