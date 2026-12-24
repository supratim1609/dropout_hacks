import Link from "next/link";
import { Footer } from "./components/Footer";
import { WebArt } from "./components/ui/WebArt";

export default function NotFound() {
    return (
        <main className="min-h-screen bg-ink text-paper">
            <div className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-secondary px-5 pb-16 pt-28 text-ink md:px-10">
                <div className="dots dots-fade-bl absolute inset-0 opacity-20" />
                <WebArt className="absolute -right-[450px] -top-[450px] w-[900px] md:-right-[520px] md:-top-[480px] md:w-[1200px]" strokeWidth={3} />
                <h1 className="display relative text-[clamp(11rem,40vw,36rem)]">404</h1>
                <h2 className="display relative mt-4 text-6xl md:text-8xl">TIMELINE DESTABILIZED</h2>
                <p className="relative mt-5 max-w-xl text-lg font-medium md:text-xl">
                    You&apos;ve wandered into a void dimension. This page doesn&apos;t exist in Earth-616 (or any other known universe).
                </p>
                <Link href="/" className="btn relative mt-8 self-start">Return to Safety</Link>
            </div>
            <Footer />
        </main>
    );
}
