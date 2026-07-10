import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { motion, AnimatePresence } from "motion/react";

const useMedia = (queries, values, defaultValue) => {
    const get = () => values[queries.findIndex(q => matchMedia(q).matches)] ?? defaultValue;
    const [value, setValue] = useState(get);

    useEffect(() => {
        const handler = () => setValue(get);
        queries.forEach(q => matchMedia(q).addEventListener('change', handler));
        return () => queries.forEach(q => matchMedia(q).removeEventListener('change', handler));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queries]);

    return value;
};

const useMeasure = () => {
    const ref = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useLayoutEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ width, height });
        });
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);

    return [ref, size];
};

const preloadImages = async urls => {
    await Promise.all(
        urls.map(
            src =>
                new Promise(resolve => {
                    const img = new Image();
                    img.src = src;
                    img.onload = img.onerror = () => resolve();
                })
        )
    );
};

const Masonry = ({
                     items,
                     ease = 'power3.out',
                     duration = 0.6,
                     stagger = 0.05,
                     animateFrom = 'bottom',
                     scaleOnHover = true,
                     hoverScale = 0.95,
                     blurToFocus = true,
                     colorShiftOnHover = false
                 }) => {
    const columns = useMedia(
        ['(min-width:1500px)', '(min-width:1000px)', '(min-width:600px)', '(min-width:400px)'],
        [5, 4, 3, 2],
        1
    );

    const [containerRef, { width }] = useMeasure();
    const [imagesReady, setImagesReady] = useState(false);

    const getInitialPosition = item => {
        const containerRect = containerRef.current?.getBoundingClientRect();
        if (!containerRect) return { x: item.x, y: item.y };

        let direction = animateFrom;
        if (animateFrom === 'random') {
            const dirs = ['top', 'bottom', 'left', 'right'];
            direction = dirs[Math.floor(Math.random() * dirs.length)];
        }

        switch (direction) {
            case 'top':
                return { x: item.x, y: -200 };
            case 'bottom':
                return { x: item.x, y: window.innerHeight + 200 };
            case 'left':
                return { x: -200, y: item.y };
            case 'right':
                return { x: window.innerWidth + 200, y: item.y };
            case 'center':
                return {
                    x: containerRect.width / 2 - item.w / 2,
                    y: containerRect.height / 2 - item.h / 2
                };
            default:
                return { x: item.x, y: item.y + 100 };
        }
    };

    useEffect(() => {
        let cancelled = false;

        setImagesReady(false);
        preloadImages(items.map(i => i.img)).then(() => {
            if (!cancelled) {
                setImagesReady(true);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [items]);

    const grid = useMemo(() => {
        if (!width) return [];
        const colHeights = new Array(columns).fill(0);
        const gap = 7;
        const totalGaps = (columns - 1) * gap;
        const columnWidth = (width - totalGaps) / columns;

        return items.map(child => {
            const col = colHeights.indexOf(Math.min(...colHeights));
            const x = col * (columnWidth + gap);
            const height = child.height / 2;
            const y = colHeights[col];

            colHeights[col] += height + gap;
            return { ...child, x, y, w: columnWidth, h: height };
        });
    }, [columns, items, width]);

    const hasMounted = useRef(false);

    useLayoutEffect(() => {
        if (!imagesReady) return;

        grid.forEach((item, index) => {
            const selector = `[data-key="${item.id}"]`;
            const animProps = { x: item.x, y: item.y, width: item.w, height: item.h };

            if (!hasMounted.current) {
                const start = getInitialPosition(item);
                gsap.fromTo(
                    selector,
                    {
                        opacity: 0,
                        x: start.x,
                        y: start.y,
                        width: item.w,
                        height: item.h,
                        ...(blurToFocus && { filter: 'blur(10px)' })
                    },
                    {
                        opacity: 1,
                        ...animProps,
                        ...(blurToFocus && { filter: 'blur(0px)' }),
                        duration: 0.8,
                        ease: 'power3.out',
                        delay: index * stagger
                    }
                );
            } else {
                gsap.to(selector, {
                    ...animProps,
                    duration,
                    ease,
                    overwrite: 'auto'
                });
            }
        });

        hasMounted.current = true;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [grid, imagesReady, stagger, animateFrom, blurToFocus, duration, ease]);

    const handleMouseEnter = (id) => {
        if (scaleOnHover) {
            gsap.to(`[data-key="${id}"]`, {
                scale: hoverScale,
                duration: 0.3,
                ease: 'power2.out'
            });
        }
    };

    const handleMouseLeave = (id) => {
        if (scaleOnHover) {
            gsap.to(`[data-key="${id}"]`, {
                scale: 1,
                duration: 0.3,
                ease: 'power2.out'
            });
        }
    };

    // 🔥 Full-screen viewer state
    const [activeIdx, setActiveIdx] = useState(null); // index in `items`

    // Lock scroll & handle keyboard when viewer is open
    useEffect(() => {
        if (activeIdx === null) return;
        const onKey = (e) => {
            if (e.key === 'Escape') setActiveIdx(null);
            if (e.key === 'ArrowRight') setActiveIdx(i => (i + 1) % items.length);
            if (e.key === 'ArrowLeft') setActiveIdx(i => (i - 1 + items.length) % items.length);
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [activeIdx, items.length]);

    // Helper to open viewer by clicked id
    const openById = (id) => {
        const idx = items.findIndex(i => i.id === id);
        if (idx !== -1) setActiveIdx(idx);
    };

    return (
        <div ref={containerRef} className="relative w-full h-full">
            {grid.map(item => (
                <motion.div
                    onClick={() => openById(item.id)}
                    whileHover={{ cursor: 'pointer' }}
                    key={item.id}
                    data-key={item.id}
                    className="absolute box-content"
                    style={{ willChange: 'transform, width, height, opacity' }}
                    onMouseEnter={() => handleMouseEnter(item.id)}
                    onMouseLeave={() => handleMouseLeave(item.id)}
                >
                    <div
                        className="relative w-full h-full bg-cover bg-center rounded-[10px] shadow-[0px_10px_50px_-10px_rgba(0,0,0,0.2)] uppercase text-[10px] leading-[10px]"
                        style={{ backgroundImage: `url(${item.img})` }}
                    />
                </motion.div>
            ))}

            {/* 🧊 Full-screen overlay */}
            <AnimatePresence>
                {activeIdx !== null && (
                    <motion.div
                        className="fixed inset-0 z-[9999]"
                        role="dialog"
                        aria-modal="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {/* Backdrop (click still closes) */}
                        <motion.button
                            type="button"
                            aria-label="Close"
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setActiveIdx(null)}
                        />

                        {/* Image layer (centered) — click OUTSIDE image to close */}
                        <div
                            className="relative z-10 h-full w-full flex items-center justify-center p-4"
                            onClick={(e) => {
                                // Only close if the empty container area was clicked
                                if (e.target === e.currentTarget) setActiveIdx(null);
                            }}
                        >
                            <motion.img
                                key={items[activeIdx]?.img}
                                src={items[activeIdx]?.img}
                                alt=""
                                className="max-w-[95vw] max-h-[90vh] rounded-lg shadow-2xl object-contain select-none cursor-default"
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 10, opacity: 0 }}
                                drag="x"
                                dragSnapToOrigin={false}
                                onDragEnd={(_, info) => {
                                    if (info.offset.x < -50) setActiveIdx(i => (i + 1) % items.length);
                                    if (info.offset.x > 50) setActiveIdx(i => (i - 1 + items.length) % items.length);
                                }}
                            />
                        </div>

                        {/* Fixed controls — positions unchanged, outside the image */}
                        <div className="pointer-events-none absolute inset-0 z-20">
                            <button
                                type="button"
                                aria-label="Close"
                                title="Close"
                                className="pointer-events-auto fixed cursor-pointer
                     top-[max(16px,env(safe-area-inset-top))]
                     right-[max(16px,env(safe-area-inset-right))]
                     h-11 w-11 rounded-full grid place-items-center
                     bg-white/10 hover:bg-white/20 text-white shadow-lg backdrop-blur-[4px]"
                                onClick={() => setActiveIdx(null)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6l-12 12" />
                                </svg>
                            </button>

                            {items.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Previous"
                                        title="Previous"
                                        className="pointer-events-auto fixed cursor-pointer
                         left-[max(8px,env(safe-area-inset-left))]
                         top-1/2 -translate-y-1/2
                         h-12 w-12 rounded-full grid place-items-center
                         bg-white/10 hover:bg-white/20 text-white shadow-lg backdrop-blur-[4px]"
                                        onClick={() => setActiveIdx(i => (i - 1 + items.length) % items.length)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                        </svg>
                                    </button>

                                    <button
                                        type="button"
                                        aria-label="Next"
                                        title="Next"
                                        className="pointer-events-auto fixed cursor-pointer
                         right-[max(8px,env(safe-area-inset-right))]
                         top-1/2 -translate-y-1/2
                         h-12 w-12 rounded-full grid place-items-center
                         bg-white/10 hover:bg-white/20 text-white shadow-lg backdrop-blur-[4px]"
                                        onClick={() => setActiveIdx(i => (i + 1) % items.length)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>



        </div>
    );
};

export default Masonry;
