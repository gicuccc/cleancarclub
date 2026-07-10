import React, { useRef, useEffect, useState, useMemo } from 'react';
import { InstagramEmbed, TikTokEmbed } from 'react-social-media-embed';

const InfiniteCarousel = ({ socials }) => {
    const containerRef = useRef(null);
    const measureRef = useRef(null);
    const [duration, setDuration] = useState('30s');
    const [shouldLoop, setShouldLoop] = useState(false);

    // Always define hooks first, never after a conditional return
    function useIsMobile() {
        const [isMobile, setIsMobile] = useState(false);
        useEffect(() => {
            const check = () => setIsMobile(window.matchMedia('(max-width: 768px)').matches);
            check();
            window.addEventListener('resize', check);
            return () => window.removeEventListener('resize', check);
        }, []);
        return isMobile;
    }
    const isMobile = useIsMobile();

    // Normalize data so we never short-circuit before hooks
    const safeSocials = Array.isArray(socials) ? socials : [];

    const singleSet = useMemo(() => {
        return safeSocials
            .map((social, i) => {
                const label = String(social?.platform || social?.fields?.[0]?.value || '').toLowerCase();
                const url = social?.url || social?.fields?.[1]?.value;
                if (!url) return null;

                const isTikTok = label.includes('tiktok');
                const isInstagram = label.includes('instagram');

                if (!isTikTok && !isInstagram) {
                    return null;
                }

                return isTikTok ? (
                    <div
                        key={`tt-${i}`}
                        className="w-[320px] overflow-hidden rounded-xl scale-85 mr-[-20px] ml-[-20px]"
                    >
                        <TikTokEmbed url={url} width="100%" />
                    </div>
                ) : (
                    <div key={`ig-${i}`} className="w-[320px] overflow-hidden rounded-xl">
                        <InstagramEmbed url={url} width="100%" />
                    </div>
                );
            })
            .filter(Boolean);
    }, [safeSocials]);

    const doubledSet = useMemo(() => {
        if (!singleSet.length) return [];
        return [
            ...singleSet.map((el, i) => React.cloneElement(el, { key: `a-${i}` })),
            ...singleSet.map((el, i) => React.cloneElement(el, { key: `b-${i}`, 'aria-hidden': true })),
        ];
    }, [singleSet]);

    useEffect(() => {
        const measure = () => {
            const containerWidth = containerRef.current?.offsetWidth || 0;
            const singleSetWidth = measureRef.current?.scrollWidth || 0;

            if (!singleSetWidth) {
                setShouldLoop(false);
                return;
            }

            setShouldLoop(singleSet.length > 1 && singleSetWidth > containerWidth);

            const pxPerSec = !isMobile ? 200 : 150;
            const seconds = Math.max(20, singleSetWidth / pxPerSec);
            setDuration(`${seconds}s`);
        };

        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [isMobile, singleSet]);

    if (!singleSet.length) {
        return <div className="w-full overflow-hidden" />; // empty but valid
    }

    const renderedSet = shouldLoop ? doubledSet : singleSet;

    return (
        <div
            ref={containerRef}
            className="w-full overflow-hidden group justify-items-center items-center grid mt-[-50px] mb-[-55px] z-100"
        >
            <div
                ref={measureRef}
                aria-hidden="true"
                className="pointer-events-none absolute invisible h-0 overflow-hidden grid grid-flow-col auto-cols-max whitespace-nowrap gap-5"
            >
                {singleSet}
            </div>
            <div
                className={`justify-items-center items-center grid grid-flow-col auto-cols-max whitespace-nowrap gap-5 ${shouldLoop ? 'carousel-track' : ''}`}
                style={{ animationDuration: shouldLoop ? duration : undefined, willChange: shouldLoop ? 'transform' : undefined }}
            >
                {renderedSet}
            </div>

            <style>{`
        @keyframes scroll-x {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .carousel-track {
          animation-name: scroll-x;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          animation-play-state: running;
        }
        .group:hover .carousel-track {
          animation-play-state: paused;
        }
      `}</style>
        </div>
    );
};

export default InfiniteCarousel;
