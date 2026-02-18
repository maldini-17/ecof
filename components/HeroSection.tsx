import React from 'react';
import { Coffee } from 'lucide-react';

const HeroSection = () => (
    <section className="relative h-screen w-full bg-[#050505] overflow-hidden flex items-center justify-center">

        {/* 1. Background Image: ร้านกาแฟโทนดาร์ก มีไฟส้มๆ */}
        {/* We use a high quality dark interior coffee shop image */}
        <div
            className="absolute inset-0 bg-cover bg-center z-0"
            style={{
                backgroundImage: "url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=2047&auto=format&fit=crop')",
                filter: "brightness(0.6) contrast(1.1)"
            }}
        />

        {/* Overlay Dark Gradient to make bottom fade out for buttons text or just general mood */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 z-0" />

        {/* Content Container */}
        <div className="relative z-10 w-full h-full max-w-7xl mx-auto px-6 flex flex-col items-center justify-center">

            {/* 2. Neon Sign "BLACK DRIP CAFE" */}
            {/* Positoned slightly up from center to leave room for buttons */}
            <div className="flex flex-col items-center justify-center mb-16 md:mb-24 scale-90 md:scale-110">
                <div className="relative border-[6px] border-white rounded-full w-[280px] h-[280px] md:w-[320px] md:h-[320px] flex flex-col items-center justify-center shadow-[0_0_20px_#fff,inset_0_0_20px_#fff]">
                    {/* Inner Content */}
                    <div className="flex flex-col items-center gap-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
                        <Coffee size={48} className="text-white mb-2" strokeWidth={1.5} />

                        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-widest text-center leading-none" style={{ textShadow: "0 0 10px rgba(255,255,255,0.8)" }}>
                            BLACK DRIP
                        </h1>
                        <span className="text-xl md:text-2xl font-light text-white tracking-[0.3em] mt-1" style={{ textShadow: "0 0 10px rgba(255,255,255,0.8)" }}>
                            CAFE
                        </span>

                        <div className="mt-2 text-white">
                            <Coffee size={32} strokeWidth={1.5} />
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Buttons Area - Floating near bottom */}
            {/* Positioned absolutely or flex-end depending on preference, here flex to keep relative to neon */}
            <div className="absolute bottom-16 md:bottom-24 flex gap-6 md:gap-8">
                <button className="px-8 py-3 bg-transparent border-2 border-white rounded-full text-white font-bold text-lg tracking-wider hover:bg-white hover:text-black transition-all duration-300 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                    Our Review
                </button>
                <button className="px-8 py-3 bg-transparent border-2 border-white rounded-full text-white font-bold text-lg tracking-wider hover:bg-white hover:text-black transition-all duration-300 shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                    Our Menu
                </button>
            </div>

        </div>
    </section>
);

export default HeroSection;
