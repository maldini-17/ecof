"use client";

import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const NAV_ITEMS = ['HOW IT COME', 'OUR MENU', 'OUR REVIEW', 'CONTACT US'];

    return (
        <nav
            className={`fixed z-50 transition-all duration-500 ease-in-out backdrop-blur-md
        ${isScrolled
                    ? 'top-6 left-1/2 -translate-x-1/2 w-[95%] md:w-[85%] max-w-6xl h-20 rounded-full border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]'
                    : 'top-0 left-0 w-full h-24 border-b border-white/5'
                }
      `}
            style={{
                // 1. สีพื้นหลัง: ถ้าอยู่บนสุดให้เข้มหน่อย พอเลื่อนลงให้ใสขึ้น
                backgroundColor: isScrolled ? 'rgba(26, 26, 26, 0.85)' : '#1a1a1a',

                // 2. Texture Background
                backgroundImage: `
          repeating-linear-gradient(
            90deg,
            transparent,
            transparent 66px,
            rgba(0, 0, 0, 0.3) 68px,    
            rgba(0, 0, 0, 0.9) 69px,    
            rgba(255, 255, 255, 0.05) 70px 
          ),
          url('https://www.transparenttextures.com/patterns/asfalt-dark.png')
        `,
            }}
        >
            <div className="w-full h-full flex justify-between items-center relative z-10 px-8 md:px-12">

                {/* --- LOGO --- */}
                <div className="text-2xl md:text-3xl font-bold tracking-[0.05em] text-[#e5e5e5] uppercase font-sans cursor-pointer hover:text-white transition-colors">
                    E' COFFEE
                </div>

                {/* --- DESKTOP MENU --- */}
                <div className="hidden md:flex gap-12 lg:gap-16 items-center h-full">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item}
                            href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                            className="text-[10px] lg:text-[11px] font-bold tracking-[0.15em] text-[#d4d4d4] hover:text-white transition-colors uppercase opacity-90 hover:opacity-100"
                        >
                            {item}
                        </a>
                    ))}
                    {/* <a
                        href="/order"
                        className="bg-[#d4a373] hover:bg-[#c49363] text-black text-[11px] font-bold uppercase tracking-[0.1em] px-5 py-2 rounded-full transition-all hover:scale-105"
                    >
                        Order Now
                    </a> */}
                </div>

                {/* --- MOBILE TOGGLE --- */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="md:hidden text-[#e5e5e5] hover:text-white transition-colors p-2"
                >
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* --- MOBILE MENU --- */}
            <div
                className={`absolute left-0 w-full overflow-hidden transition-all duration-500 ease-in-out md:hidden shadow-2xl border border-white/5
            ${isOpen ? 'max-h-[400px] opacity-100 translate-y-0' : 'max-h-0 opacity-0 -translate-y-4'}
            ${isScrolled ? 'top-[110%] rounded-3xl' : 'top-full rounded-b-3xl'}
        `}
                style={{
                    backgroundColor: '#1a1a1a',
                    // ใส่ Texture ให้เหมือนข้างบน
                    backgroundImage: `
                repeating-linear-gradient(90deg, transparent, transparent 66px, rgba(0, 0, 0, 0.3) 68px, rgba(0, 0, 0, 0.9) 69px, rgba(255, 255, 255, 0.05) 70px),
                url('https://www.transparenttextures.com/patterns/asfalt-dark.png')
             `
                }}
            >
                <div className="flex flex-col gap-6 p-6 items-center justify-center">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item}
                            href="#"
                            className="text-[#d4d4d4] hover:text-white text-xs font-bold tracking-[0.2em] uppercase transition-colors"
                            onClick={() => setIsOpen(false)}
                        >
                            {item}
                        </a>
                    ))}
                    {/* <a
                        href="/order"
                        className="bg-[#d4a373] text-black text-xs font-bold uppercase tracking-[0.1em] px-8 py-3 rounded-full mt-4"
                        onClick={() => setIsOpen(false)}
                    >
                        Order Now
                    </a> */}
                </div>
            </div>

        </nav>
    );
};

export default Navbar;
