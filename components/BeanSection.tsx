"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/utils/supabase/client';
import { Bean } from '@/types';

const BeanSection = () => {
    const [beans, setBeans] = useState<Bean[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBeans = async () => {
            const { data, error } = await supabase.from('beans').select('*').order('created_at', { ascending: true });
            if (data) setBeans(data);
            if (error) console.error('Error fetching beans:', error);
            setLoading(false);
        };
        fetchBeans();
    }, []);

    const handleNext = () => {
        if (beans.length === 0) return;
        setCurrentIndex((prev) => (prev + 1) % beans.length);
    };

    if (loading) return <div className="h-screen bg-[#050505] flex items-center justify-center text-[#d4a373]">Loading Beans...</div>;
    if (beans.length === 0) return null; // Or show a fallback

    const currentBean = beans[currentIndex];

    // Helper to get image path (handle both local and supabase urls)
    // Actually standard <Image src={url} /> handles both relative and absolute paths fine.

    return (
        <section id="our-menu" className="bg-[#050505] py-32 relative overflow-hidden min-h-screen flex items-center selection:bg-[#d4a373] selection:text-white font-sans">

            {/* Background Particles */}
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">

                {/* Title & Description */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-16 text-center w-full">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentBean.name}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h3 className="text-white/50 tracking-[0.3em] font-light text-sm uppercase mb-2">
                                {currentBean.name}
                            </h3>
                            <p className="text-[#d4a373] text-lg font-serif italic">
                                "{currentBean.description}"
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-center">

                    {/* --- LEFT STATS (Aligned Right) --- */}
                    <div className="space-y-8 text-right hidden md:flex flex-col items-end order-1">
                        {currentBean.stats.left.map((stat, i) => (
                            <div key={stat.name} className="flex flex-col gap-2 w-full max-w-[240px] items-end group">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-white/40 tracking-widest uppercase group-hover:text-white transition-colors">
                                        {stat.name}
                                    </span>
                                </div>
                                {/* Bar Container */}
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden relative">
                                    {/* Active Bar with Animation */}
                                    <motion.div
                                        key={`${currentBean.id}-${stat.name}`} // เปลี่ยน key เพื่อให้ animate ใหม่
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stat.value}%` }}
                                        transition={{ duration: 0.8, ease: "easeOut", delay: i * 0.1 }}
                                        className="h-full rounded-full absolute right-0"
                                        style={{ backgroundColor: currentBean.color }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* --- CENTER BEAN (Clickable) --- */}
                    <div
                        onClick={handleNext}
                        className="relative flex justify-center py-20 md:py-0 h-[450px] items-center cursor-pointer group order-first md:order-2"
                    >
                        <AnimatePresence mode="popLayout">
                            {/* Floating Top Bean */}
                            <motion.div
                                key={`top-${currentBean.id}`}
                                initial={{ opacity: 0, y: -20, x: 20 }}
                                animate={{ opacity: 0.8, y: 0, x: 0 }}
                                exit={{ opacity: 0, y: -20, x: 20 }}
                                transition={{ duration: 0.5 }}
                                className="absolute top-4 right-4 md:top-0 md:right-10 w-16 h-16 z-20 pointer-events-none"
                            >
                                {currentBean.top_img && (
                                    <Image src={currentBean.top_img} alt="Floating Bean" fill className="object-contain rotate-45" />
                                )}
                            </motion.div>

                            {/* Main Bean */}
                            <motion.div
                                key={`main-${currentBean.id}`}
                                initial={{ opacity: 0, scale: 0.8, rotate: -45 }}
                                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                exit={{ opacity: 0, scale: 1.2, rotate: 45 }}
                                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                className="relative w-64 h-64 md:w-[420px] md:h-[420px] z-10"
                            >
                                <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full scale-75 group-hover:scale-100 transition-transform duration-500" />
                                {currentBean.image_main && (
                                    <Image
                                        src={currentBean.image_main}
                                        alt="Premium Coffee Bean"
                                        fill
                                        className="object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                                        priority
                                    />
                                )}
                            </motion.div>

                            {/* Floating Bottom Bean */}
                            <motion.div
                                key={`bot-${currentBean.id}`}
                                initial={{ opacity: 0, y: 20, x: -20 }}
                                animate={{ opacity: 0.6, y: 0, x: 0 }}
                                exit={{ opacity: 0, y: 20, x: -20 }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="absolute bottom-4 left-4 md:-bottom-2 md:-left-2 w-12 h-12 z-20"
                            >
                                {currentBean.bot_img && (
                                    <Image src={currentBean.bot_img} alt="Floating Bean" fill className="object-contain -rotate-12" />
                                )}
                            </motion.div>
                        </AnimatePresence>

                        {/* Click Hint */}
                        <div className="absolute inset-0 border border-dashed border-white/10 rounded-full scale-110 opacity-0 group-hover:opacity-100 transition-all duration-500 animate-[spin_10s_linear_infinite]" />
                    </div>

                    {/* --- RIGHT STATS (Aligned Left) --- */}
                    <div className="space-y-8 hidden md:flex flex-col items-start order-3">
                        {currentBean.stats.right.map((stat, i) => (
                            <div key={stat.name} className="flex flex-col gap-2 w-full max-w-[240px] items-start group">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-white/40 tracking-widest uppercase group-hover:text-white transition-colors">
                                        {stat.name}
                                    </span>
                                </div>
                                {/* Bar Container */}
                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden relative">
                                    {/* Active Bar with Animation */}
                                    <motion.div
                                        key={`${currentBean.id}-${stat.name}`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${stat.value}%` }}
                                        transition={{ duration: 0.8, ease: "easeOut", delay: i * 0.1 }}
                                        className="h-full rounded-full absolute left-0"
                                        style={{ backgroundColor: currentBean.color }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                </div>

                {/* Next Button */}
                <div
                    onClick={handleNext}
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer group translate-y-24 md:translate-y-20 z-20"
                >
                    <div className="h-12 w-[1px] bg-gradient-to-b from-transparent to-white/50 mb-4" />
                    <div className="relative w-14 h-14 rounded-full border border-white/20 flex items-center justify-center overflow-hidden group-hover:border-[#d4a373] transition-colors duration-300">
                        <motion.div
                            key={currentBean.id}
                            initial={{ rotate: 180, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            className="w-6 h-6 relative"
                        >
                            {currentBean.top_img && (
                                <Image src={currentBean.top_img} alt="Small Bean" fill className="object-contain" />
                            )}
                        </motion.div>
                    </div>
                    <span className="text-[10px] text-white/40 mt-2 tracking-widest group-hover:text-white transition-colors">NEXT</span>
                </div>

            </div>
        </section>
    );
};

export default BeanSection;
