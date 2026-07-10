import React, {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {motion, useMotionValue, animate} from "motion/react";
import {ChevronLeft, ChevronRight} from "lucide-react"; // optional; or replace with text

/**
 * Full-bleed, responsive, drag-to-swipe image carousel.
 * - Fills parent (w-full h-full). Make sure parent has a real height!
 * - Mouse/touch drag
 * - Arrow buttons + keyboard arrows
 * - Resize-aware (snaps correctly on resize)
 * - Optional looping
 */
export default function CustomImageSwiper({
                                              images = [],
                                              initialIndex = 0,
                                              loop = true,
                                              objectFit = "contain", // "contain" or "cover"
                                              className = ""
                                          }) {
    const containerRef = useRef(null);
    const [index, setIndex] = useState(Math.min(Math.max(initialIndex, 0), Math.max(images.length - 1, 0)));
    const [width, setWidth] = useState(0);
    const x = useMotionValue(0);

    // measure container width
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const ro = new ResizeObserver(() => setWidth(el.clientWidth));
        setWidth(el.clientWidth);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // snap to index whenever it changes or width changes
    useEffect(() => {
        const target = -index * width;
        animate(x, target, { type: "spring", stiffness: 300, damping: 35 });
    }, [index, width, x]);

    const count = images.length;

    const clampIndex = useCallback((i) => {
        if (loop) return (i + count) % count;
        return Math.min(Math.max(i, 0), count - 1);
    }, [loop, count]);

    const next = useCallback(() => setIndex(i => clampIndex(i + 1)), [clampIndex]);
    const prev = useCallback(() => setIndex(i => clampIndex(i - 1)), [clampIndex]);

    // keyboard arrows
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "ArrowRight") next();
            if (e.key === "ArrowLeft") prev();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [next, prev]);

    // drag end logic: decide if we move slide
    const onDragEnd = (_e, info) => {
        if (!width) return;
        const dragOffset = info.offset.x;   // negative if dragged left
        const velocity = info.velocity.x;
        const threshold = width * 0.2;

        // spicy physics: consider velocity + distance
        if (dragOffset < -threshold || velocity < -500) {
            next();
        } else if (dragOffset > threshold || velocity > 500) {
            prev();
        } else {
            // snap back
            animate(x, -index * width, { type: "spring", stiffness: 300, damping: 35 });
        }
    };

    const fitClass = useMemo(() => (
        objectFit === "cover" ? "object-cover" : "object-contain"
    ), [objectFit]);

    if (!count) return null;

    return (
        <div
            ref={containerRef}
            className={`relative w-full h-full overflow-hidden select-none ${className}`}
            role="region"
            aria-roledescription="carousel"
            aria-label="Product images"
        >
            {/* Track */}
            <motion.div
                className="absolute inset-0"
                style={{ x, display: "flex", touchAction: "pan-y" }}
                drag="x"
                dragConstraints={{ left: -((count - 1) * width), right: 0 }}
                onDragEnd={onDragEnd}
            >
                {images.map((src, i) => (
                    <div
                        key={i}
                        className="shrink-0 h-full"
                        style={{ width: `${width}px` }}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${i + 1} of ${count}`}
                    >
                        <img
                            src={src}
                            alt={`Image ${i + 1}`}
                            className={`w-full h-full ${fitClass}`}
                            draggable={false}
                        />
                    </div>
                ))}
            </motion.div>

            {/* Left/Right arrows */}
            <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 hover:bg-black/60 p-2 backdrop-blur text-white"
                aria-label="Previous image"
            >
                <ChevronLeft className="w-6 h-6" />
            </button>
            <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 hover:bg-black/60 p-2 backdrop-blur text-white"
                aria-label="Next image"
            >
                <ChevronRight className="w-6 h-6" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                {images.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setIndex(i)}
                        className={`h-2 w-2 rounded-full transition ${
                            i === index ? "bg-white" : "bg-white/40 hover:bg-white/70"
                        }`}
                        aria-label={`Go to image ${i + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
