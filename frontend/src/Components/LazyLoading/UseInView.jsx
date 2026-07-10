// hooks/useInView.js
import { useEffect, useRef, useState } from "react";

export function useInView({ root = null, rootMargin = "100%", threshold = 0, once = true } = {}) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === "undefined") {
            setInView(true);
            return;
        }
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(e => {
                    if (e.isIntersecting) {
                        setInView(true);
                        if (once) observer.disconnect();
                    } else if (!once) {
                        setInView(false);
                    }
                });
            },
            { root, rootMargin, threshold }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [root, rootMargin, threshold, once]);

    return { ref, inView };
}
