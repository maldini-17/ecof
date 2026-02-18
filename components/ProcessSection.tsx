"use client";

import React, { useState } from 'react';
import { Lightbulb, Map, Hammer, Store } from 'lucide-react';

const steps = [
    {
        title: "INSPIRATION",
        sub: "The Beginning of Passion",
        description: "จุดเริ่มต้นจากความรักและความหลงใหลในรสชาติกาแฟ เราเดินทางเก็บเกี่ยวแรงบันดาลใจจากคาเฟ่ทั่วโลก เพื่อค้นหารสชาติและบรรยากาศที่ใช่สำหรับการสร้างสรรค์พื้นที่แห่งความสุข",
        img: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80",
        icon: Lightbulb
    },
    {
        title: "EXPLORATION",
        sub: "Sourcing the Best",
        description: "การเดินทางเสาะหาเมล็ดกาแฟคุณภาพเยี่ยมจากแหล่งปลูกชั้นนำ ทั้งในและต่างประเทศ เพื่อให้ได้มาซึ่งวัตถุดิบที่ดีที่สุดที่จะนำมาถ่ายทอดรสชาติอันเป็นเอกลักษณ์",
        img: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&q=80",
        icon: Map
    },
    {
        title: "CRAFTING",
        sub: "Design & Build",
        description: "ทุ่มเทเวลาในการออกแบบและก่อสร้างร้านอย่างพิถีพิถัน ใส่ใจในทุกรายละเอียด ตั้งแต่การตกแต่งภายในไปจนถึงการวางระบบบาร์ เพื่อให้ลูกค้าได้รับประสบการณ์ที่ดีที่สุด",
        img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80",
        icon: Hammer
    },
    {
        title: "OPENING",
        sub: "Welcome to Our Home",
        description: "วันที่ความฝันเป็นจริง เราพร้อมเปิดประตูต้อนรับทุกคนให้เข้ามาสัมผัสบรรยากาศอบอุ่นและรสชาติกาแฟที่ตั้งใจชงด้วยความรัก ให้กลายเป็นร้านกาแฟในดวงใจของคุณ",
        img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80", // Using a nice cafe shot
        icon: Store
    }
];

const ProcessSection = () => {
    const [activeStepIndex, setActiveStepIndex] = useState(0);

    return (
        <section id="how-it-come" className="bg-black py-24 px-6 md:px-12 relative overflow-hidden min-h-screen flex items-center">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-4 items-center w-full">

                {/* =========================================
            LEFT COLUMN: PICTURE (ขยับมาชิดขวาของ Grid ตัวเอง)
           ========================================= */}
                <div className="md:col-span-5 flex justify-center md:justify-end h-full relative z-10">
                    <div className="w-full max-w-[420px] aspect-[3/4] relative overflow-hidden shadow-2xl border border-white/10 rounded-sm">
                        {steps.map((step, idx) => (
                            <img
                                key={idx}
                                src={step.img}
                                alt={step.title}
                                className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out
                     ${idx === activeStepIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}
                   `}
                            />
                        ))}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                        <div className="absolute bottom-8 left-8 border-l-4 border-[#c5a065] pl-4">
                            <p className="text-[#c5a065] text-xs tracking-[0.2em] uppercase mb-2 font-bold">Our Journey</p>
                            <h3 className="text-white text-3xl font-bold uppercase tracking-wider">
                                {steps[activeStepIndex].title}
                            </h3>
                        </div>
                    </div>
                </div>

                {/* =========================================
            CENTER SPACE: เว้นว่างไว้ 1 Column เพื่อความโปร่ง
           ========================================= */}
                <div className="hidden md:block md:col-span-1"></div>

                {/* =========================================
            RIGHT COLUMN: TIMELINE (เริ่มที่ Col 7)
           ========================================= */}
                <div className="md:col-span-6 relative pl-4 md:pl-16 select-none">
                    <div className="space-y-10 relative">

                        {/* Background Path Line */}
                        <div className="absolute left-[32px] md:left-[40px] top-0 bottom-0 w-[1px] bg-neutral-800 -translate-x-1/2" />

                        {/* Active Flow Line */}
                        <div
                            className="absolute left-[32px] md:left-[40px] top-0 w-[2px] bg-[#c5a065] -translate-x-1/2 transition-all duration-700 ease-out shadow-[0_0_20px_#c5a065]"
                            style={{
                                height: `${(activeStepIndex / (steps.length - 1)) * 100}%`
                            }}
                        />

                        {steps.map((step, idx) => {
                            const isCompleted = idx < activeStepIndex;
                            const isActive = idx === activeStepIndex;
                            const Icon = step.icon;

                            return (
                                <div
                                    key={idx}
                                    onClick={() => setActiveStepIndex(idx)}
                                    className="flex items-start gap-8 md:gap-12 relative z-10 group cursor-pointer"
                                >
                                    {/* ICON NODE */}
                                    <div className="relative flex flex-col items-center shrink-0">
                                        <div className={`
                                  rounded-full flex items-center justify-center border-2 md:border-4 z-10 transition-all duration-500
                                  ${isActive
                                                ? 'w-16 h-16 md:w-20 md:h-20 bg-black border-[#c5a065] shadow-[0_0_40px_rgba(197,160,101,0.3)] scale-110'
                                                : isCompleted
                                                    ? 'w-12 h-12 md:w-16 md:h-16 bg-[#c5a065] border-black'
                                                    : 'w-12 h-12 md:w-16 md:h-16 bg-[#0a0a0a] border-[#333] group-hover:border-[#c5a065]/50'
                                            }
                               `}>
                                            <Icon className={`transition-all duration-300 ${isActive ? 'text-[#c5a065] w-6 h-6 md:w-8 md:h-8' :
                                                isCompleted ? 'text-black w-5 h-5 md:w-6 md:h-6' :
                                                    'text-neutral-700 w-5 h-5 md:w-6 md:h-6'
                                                }`} />
                                        </div>
                                    </div>

                                    {/* CONTENT AREA */}
                                    <div className="w-full pt-1 md:pt-4">
                                        <h2 className={`text-xl md:text-2xl font-bold uppercase tracking-[0.2em] transition-all duration-300 ${isActive ? 'text-white translate-x-2' : 'text-neutral-800 translate-x-0'}`}>
                                            {step.title}
                                        </h2>

                                        <div className={`overflow-hidden transition-all duration-700 ease-in-out ${isActive ? 'max-h-60 opacity-100 mt-4 translate-x-2' : 'max-h-0 opacity-0 translate-x-0'
                                            }`}>
                                            <p className="text-neutral-400 text-sm md:text-base leading-relaxed max-w-md mb-3 font-light">
                                                {step.description}
                                            </p>
                                            <p className="text-[#c5a065] text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase">
                                                — {step.sub}
                                            </p>
                                        </div>

                                        {!isActive && <div className="h-4" />}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProcessSection;
