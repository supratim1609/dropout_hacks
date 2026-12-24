"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { MultiverseProvider } from "@/app/context/MultiverseContext";
import { SpideyCursor } from "./SpideyCursor";
import { SmoothScroll } from "./SmoothScroll";
import { WebShooter } from "./WebShooter";
import { Navbar } from "./Navbar";
import { LoadingScreen } from "./LoadingScreen";
import { MultiverseTuner } from "./MultiverseTuner";
import { RealityGlitchOverlay } from "./RealityGlitchOverlay";

export const LayoutWrapper = ({ children }: { children: React.ReactNode }) => {
    return (
        <MotionConfig reducedMotion="user">
        <MultiverseProvider>
            <SmoothScroll />
            <LoadingScreen>
                <RealityGlitchOverlay />
                <SpideyCursor />
                <WebShooter />
                <Navbar />
                <MultiverseTuner />
                {children}
            </LoadingScreen>
        </MultiverseProvider>
        </MotionConfig>
    );
};
