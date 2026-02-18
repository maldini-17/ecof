"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { supabase } from '@/utils/supabase/client';
import { RoastLevel } from '@/types';

const BrewingCurveSection = () => {
    const [roastData, setRoastData] = useState<RoastLevel[]>([]);
    const [activeStep, setActiveStep] = useState(2);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRoastLevels = async () => {
            const { data, error } = await supabase
                .from('roast_levels')
                .select('*')
                .order('id', { ascending: true });

            if (data) {
                setRoastData(data);
                // Set default active step to middle if possible, or 0
                if (data.length > 0) {
                    setActiveStep(Math.floor(data.length / 2));
                }
            }
            if (error) console.error('Error fetching roast levels:', error);
            setLoading(false);
        };
        fetchRoastLevels();
    }, []);

    if (loading) return <div className="min-h-[800px] bg-[#050505] flex items-center justify-center text-[#d4a373]">Loading Roasting Process...</div>;
    if (roastData.length === 0) return null;

    // Safety check for activeStep
    const currentStepIndex = roastData[activeStep] ? activeStep : 0;
    const currentStep = roastData[currentStepIndex];

    return (
        <section className="bg-[#050505] py-16 md:py-24 relative overflow-hidden min-h-screen md:min-h-[800px] flex items-center">
            <div className="max-w-7xl mx-auto w-full px-4 md:px-8">

                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 items-center">

                    {/* =========================================
              PART 1: Left - Showcase Image
             ========================================= */}
                    <div className="md:col-span-5 flex justify-center md:justify-start relative h-[300px] md:h-[500px] items-center order-2 md:order-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStepIndex}
                                initial={{ opacity: 0, scale: 0.9, x: -50 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.9, x: 50 }}
                                transition={{ duration: 0.4 }}
                                className="relative z-10 w-full flex justify-center md:justify-start md:-ml-32"
                            >
                                {/* Background Glow */}
                                <div className="absolute top-1/2 left-1/2 md:left-0 -translate-x-1/2 md:-translate-x-0 -translate-y-1/2 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-[#d4a373] blur-[80px] md:blur-[120px] opacity-15 rounded-full -z-10" />

                                <div className="relative w-[300px] h-[300px] md:w-[480px] md:h-[480px]">
                                    {currentStep.image && (
                                        <Image
                                            src={currentStep.image}
                                            alt="Coffee Showcase"
                                            fill
                                            className="object-cover rounded-full shadow-2xl"
                                            sizes="(max-width: 768px) 300px, 480px"
                                            priority
                                        />
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* =========================================
              PART 2: Center - Interactive Curve (Hidden on Mobile, simplified logic)
             ========================================= */}
                    <div className="hidden md:flex md:col-span-2 relative h-[500px] justify-center w-full order-2">
                        <svg className="absolute top-0 w-full h-full pointer-events-none overflow-visible" viewBox="0 0 100 500">
                            <path d="M 100 0 Q 0 250 100 500" stroke="white" strokeWidth="1" strokeOpacity="0.5" fill="none" />
                            <path d="M 100 0 Q 0 250 100 500" stroke="white" strokeWidth="10" strokeOpacity="0.05" fill="none" />
                        </svg>

                        <div className="relative w-full h-full">
                            {roastData.map((step, index) => {
                                const isActive = index === currentStepIndex;

                                // Simple positioning logic based on index and total length
                                // This attempts to distribute items along the curve generally
                                const total = roastData.length;
                                const t = total > 1 ? index / (total - 1) : 0.5;

                                const curveX = 100 * (1 - 2 * t + 2 * t * t);
                                // Offset to the left so it doesn't overlap the line
                                const leftPos = `calc(${curveX}% - 100px)`;

                                const safeTop = t * 100;

                                return (
                                    <motion.div
                                        key={step.id}
                                        onClick={() => setActiveStep(index)}
                                        className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20"
                                        style={{ top: `${safeTop}%`, left: leftPos }}
                                        animate={{ scale: isActive ? 1.2 : 1 }}
                                        whileHover={{ scale: 1.3 }}
                                    >
                                        <div className={`
                          rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl overflow-hidden relative
                          ${isActive
                                                ? 'w-24 h-24 bg-white border-4 border-white z-30'
                                                : 'w-14 h-14 bg-[#1a1a1a] border border-white/20 opacity-60 hover:opacity-100'}
                       `}>
                                            {step.image && (
                                                <Image
                                                    src={step.image}
                                                    alt={step.title}
                                                    fill
                                                    className="object-cover"
                                                    sizes="96px"
                                                />
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Mobile Navigation (Simplified) */}
                    <div className="flex md:hidden justify-center gap-4 text-white order-3 w-full py-4 overflow-x-auto">
                        {roastData.map((step, index) => (
                            <button
                                key={step.id}
                                onClick={() => setActiveStep(index)}
                                className={`px-4 py-2 rounded-full border transition-all whitespace-nowrap ${index === currentStepIndex ? 'bg-[#d4a373] border-[#d4a373] text-black' : 'border-white/20 text-white/50'}`}
                            >
                                {step.title}
                            </button>
                        ))}
                    </div>


                    {/* =========================================
              PART 3: Right - Content
             ========================================= */}
                    <div className="md:col-span-5 pl-4 md:pl-12 flex flex-col justify-center text-center md:text-left order-1 md:order-3">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStepIndex}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="h-1 w-16 bg-[#d4a373] mb-6 mx-auto md:mx-0" />
                                <h2 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight">
                                    {currentStep.title}
                                </h2>
                                <ul className="space-y-2 mb-8 max-w-sm mx-auto md:mx-0">
                                    {currentStep.specs?.map((spec, i) => (
                                        <motion.li
                                            key={i}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.1 + (i * 0.1) }}
                                            className="flex items-center gap-3 text-neutral-300/80 font-light"
                                        >
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#d4a373]" />
                                            {spec}
                                        </motion.li>
                                    ))}
                                </ul>
                                <p className="text-lg md:text-xl text-neutral-400 font-light leading-relaxed">
                                    {currentStep.description}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default BrewingCurveSection;
