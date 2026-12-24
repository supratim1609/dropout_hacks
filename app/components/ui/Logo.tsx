import React from "react";
import Image from "next/image";

/** logo.png has wide transparent margins; this frames just the lettering at the given width. */
export const Logo = ({ width = 150, priority = false }: { width?: number; priority?: boolean }) => {
    const full = width / 0.6;
    return (
        <span className="relative block overflow-hidden" style={{ width, height: width * 0.4 }}>
            <Image
                src="/logo.png"
                alt="Dropout Hacks"
                width={640}
                height={360}
                priority={priority}
                className="absolute max-w-none"
                style={{ width: full, height: "auto", left: -full * 0.2, top: -full * 0.145 }}
            />
        </span>
    );
};
