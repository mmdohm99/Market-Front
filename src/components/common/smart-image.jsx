import { useState } from "react";
import { ImageOff } from "lucide-react";
import { optimizeImage, imageSrcSet } from "@/lib/image";
import { cn } from "@/lib/utils";

/**
 * Optimised, lazy-loaded image with a soft placeholder and graceful fallback.
 * `width` is the largest size it is shown at; `sizes` helps the browser pick.
 */
function SmartImage({ src, alt = "", width = 600, sizes, priority = false, className, imgClassName, ...props }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!src);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {!loaded && !failed && <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-muted via-card to-muted bg-[length:200%_100%]" />}
      {failed ? (
        <div className="absolute inset-0 grid place-items-center text-muted-foreground">
          <ImageOff className="h-6 w-6" aria-hidden />
        </div>
      ) : (
        <img
          src={optimizeImage(src, width)}
          srcSet={sizes ? imageSrcSet(src) : undefined}
          sizes={sizes}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchpriority={priority ? "high" : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0", imgClassName)}
          {...props}
        />
      )}
    </div>
  );
}

export default SmartImage;
