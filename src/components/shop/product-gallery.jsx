import { useEffect, useRef, useState } from "react";
import SmartImage from "@/components/common/smart-image";
import { optimizeImage } from "@/lib/image";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

/**
 * Swipeable gallery: scroll-snap on touch, thumbnails + hover zoom on desktop.
 */
function ProductGallery({ images, title }) {
  const { t, isRTL } = useT();
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null);
  const trackRef = useRef(null);

  const imagesKey = images.join("|");
  useEffect(() => setActive(0), [imagesKey]);

  const goTo = (index) => {
    setActive(index);
    const track = trackRef.current;
    // RTL scroll containers use negative scrollLeft values.
    track?.scrollTo({ left: (isRTL ? -1 : 1) * index * track.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const index = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    if (index !== active) setActive(index);
  };

  const onMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
  };

  if (!images.length) return <SmartImage src="" alt={title} className="aspect-[4/5] rounded-clay shadow-clay" />;

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto md:max-h-[640px] md:w-20 md:flex-col md:overflow-y-auto">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t("product.showImage", { n: i + 1 })}
              aria-current={i === active}
              className={cn("shrink-0 overflow-hidden rounded-2xl p-1 transition", i === active ? "bg-primary/15 shadow-clay-sm" : "opacity-70 hover:opacity-100")}
            >
              <SmartImage src={image} alt="" width={160} className="h-20 w-16 rounded-xl md:h-24 md:w-full" />
            </button>
          ))}
        </div>
      )}

      <div className="relative flex-1">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-clay shadow-clay"
        >
          {images.map((image, i) => (
            <div
              key={image}
              className="relative w-full shrink-0 snap-center"
              onMouseMove={i === active ? onMove : undefined}
              onMouseLeave={() => setZoom(null)}
            >
              <SmartImage src={image} alt={t("product.imageN", { title, n: i + 1 })} width={1000} priority={i === 0} className="aspect-[4/5]" />
              {zoom && i === active && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 hidden bg-no-repeat md:block"
                  style={{
                    backgroundImage: `url(${optimizeImage(image, 1800)})`,
                    backgroundSize: "200%",
                    backgroundPosition: `${zoom.x}% ${zoom.y}%`,
                  }}
                />
              )}
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-card/80 px-2.5 py-1.5 backdrop-blur md:hidden">
            {images.map((_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full transition-all", i === active ? "w-5 bg-primary" : "w-1.5 bg-muted-foreground/40")} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductGallery;
