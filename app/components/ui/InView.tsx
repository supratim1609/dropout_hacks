"use client";

import React, { useEffect, useRef } from "react";

/** Sets data-in once the element has scrolled into view; the animation itself lives in CSS. */
export const InView = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const seen = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            el.dataset.in = "true";
            seen.disconnect();
        }, { rootMargin: "0px 0px -28% 0px" });
        seen.observe(el);
        return () => seen.disconnect();
    }, []);
    return <div ref={ref} className={className}>{children}</div>;
};
