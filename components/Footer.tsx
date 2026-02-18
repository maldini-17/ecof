"use client";

import React from 'react';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';

const Footer = () => (
    <footer id="contact-us" className="bg-[#050505] text-white py-16 border-t border-white/5 relative overflow-hidden">

        {/* --- ปรับความสว่างตรงนี้ --- */}
        <div className="absolute inset-0 z-0">
            <Image
                src="https://res.cloudinary.com/dlepqo9ao/image/upload/v1770101023/next-upload/ppmuxtrq57ytyqcwuekp.jpg"
                alt="Footer Texture"
                fill
                // 1. เปลี่ยน opacity-10 เป็น opacity-40 ให้สว่างขึ้น
                className="object-cover opacity-40 grayscale"
            />
            {/* 2. ปรับ Gradient ให้โปร่งขึ้นนิดนึง (จาก /90 เป็น /60) */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
        </div>
        {/* ------------------------- */}

        {/* เส้นตกแต่งด้านบน */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#d4a373] to-transparent opacity-50 z-20" />

        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
            <h2 className="text-3xl font-bold tracking-[0.2em] mb-4 uppercase drop-shadow-md">
                Contact Us
            </h2>
            <p className="text-neutral-300 mb-12 font-light text-sm tracking-wide shadow-black drop-shadow-sm">
                ติดตามและรับชมข่าวสารของ E' Coffee ได้ที่ช่องด้านล่างนี้
            </p>

            <div className="flex flex-wrap justify-center gap-6 mb-16">
                {['Facebook', 'Instagram', 'TikTok'].map((social) => (
                    <button key={social} className="w-40 py-3 border border-white/20 rounded-full hover:bg-white hover:text-black hover:border-white transition-all duration-300 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 group backdrop-blur-md bg-black/40 shadow-lg">
                        {social} <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                ))}
            </div>

            <div className="text-[10px] text-neutral-400 uppercase tracking-[0.2em] font-medium">
                © 2026 Design By Arisza Thailand
            </div>
        </div>
    </footer>
);

export default Footer;
