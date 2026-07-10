// components/LazyOnVisible.js
import React, { lazy, Suspense, useEffect, useState } from "react";
import { useInView } from "./UseInView.jsx";

export default function LazyOnVisible({ loader, placeholder, rootMargin = "100%", keepMounted = true, props }) {
    const { ref, inView } = useInView({ rootMargin, once: keepMounted });
    const [Comp, setComp] = useState(null);

    useEffect(() => {
        if (inView && !Comp) {
            setComp(lazy(loader)); // import() fires only when visible
        }
    }, [inView, Comp, loader]);

    return (
        <div ref={ref}>
            {Comp ? (
                <Suspense fallback={placeholder || <DefaultSkeleton />}>
                    <Comp {...props} />
                </Suspense>
            ) : (
                placeholder || <DefaultSkeleton />
            )}
        </div>
    );
}

function DefaultSkeleton() {
    return <div className="h-40 rounded-2xl bg-gray-200 animate-pulse" />;
}
