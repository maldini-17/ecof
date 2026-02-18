"use client";

import React, { useState, useEffect } from 'react';
import { Star, X } from 'lucide-react';
import { supabase } from '@/utils/supabase/client';
import { Review } from '@/types';

const ReviewSection = () => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Image matching the reference style (Coffee and Cake on dark table)
    const bgImage = "https://res.cloudinary.com/dlepqo9ao/image/upload/v1770967199/next-upload/jhyubbfrn9bo83ya5wme.jpg";

    useEffect(() => {
        const fetchReviews = async () => {
            const { data, error } = await supabase.from('reviews').select('*');
            if (data) setReviews(data);
            if (error) console.error('Error fetching reviews:', error);
            setLoading(false);
        };
        fetchReviews();
    }, []);

    if (loading) return null; // Or a loading spinner

    return (
        <section id="our-review" className="relative w-full h-[800px] bg-black overflow-hidden border-t border-neutral-900 font-sans">
            {/* Background Image Container */}
            <div
                className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-700"
                style={{ backgroundImage: `url('${bgImage}')` }}
            >
                <div className="absolute inset-0 bg-black/20" /> {/* Light Dark Overlay */}
            </div>

            {/* Instruction Text */}
            <div className="absolute top-10 left-0 right-0 text-center z-10 pointer-events-none">
                <p className="text-white/90 text-lg font-light tracking-wider drop-shadow-md">
                    คลิกที่รูปกาแฟ เพื่อดูรีวิว
                </p>
            </div>

            {/* Hotspots */}
            <div className="absolute inset-0 z-20">
                {reviews.map((review) => (
                    <button
                        key={review.id}
                        onClick={() => setActiveReviewId(activeReviewId === review.id ? null : review.id)}
                        className={`group absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-all duration-300
                            ${activeReviewId === review.id
                                ? 'bg-white scale-125 shadow-[0_0_25px_rgba(255,255,255,0.6)]'
                                : 'bg-white/20 hover:bg-white/40 backdrop-blur-md'
                            }`
                        }
                        style={{ left: `${review.position_x}%`, top: `${review.position_y}%` }}
                    >
                        {/* Center Dot */}
                        <div className={`w-3 h-3 rounded-full transition-colors duration-300 ${activeReviewId === review.id ? 'bg-black' : 'bg-white shadow-sm'}`} />

                        {/* Ripple Effect for inactive hotspots */}
                        {activeReviewId !== review.id && (
                            <>
                                <span className="absolute inset-0 rounded-full border border-white/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-125" />
                                <span className="absolute inset-0 rounded-full bg-white opacity-20 animate-ping duration-[2000ms]" />
                            </>
                        )}
                    </button>
                ))}
            </div>

            {/* Review Cards (Dark Transparent Theme) */}
            {reviews.map((review) => {
                const isRightSide = review.position_x > 50;
                const isBottomSide = review.position_y > 60;

                return (
                    <div
                        key={review.id}
                        style={{
                            '--x': `${review.position_x}%`,
                            '--y': `${review.position_y}%`
                        } as React.CSSProperties}
                        className={`absolute z-30 w-[90%] md:w-[380px] bg-black/70 backdrop-blur-md border border-white/10 p-8 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-500 ease-out
                            left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                            
                            md:left-[var(--x)] md:top-[var(--y)] md:transform
                            ${isRightSide ? 'md:-translate-x-[calc(100%+20px)]' : 'md:translate-x-[20px]'}
                            ${isBottomSide ? 'md:-translate-y-[calc(100%+20px)]' : 'md:translate-y-[20px]'}

                            ${activeReviewId === review.id
                                ? 'opacity-100 scale-100 visible'
                                : 'opacity-0 scale-90 invisible pointer-events-none'
                            }`
                        }
                    >
                        <div className="space-y-4">
                            {/* Header: Score & Satisfaction */}
                            <div className="flex justify-between items-start border-b border-white/10 pb-4">
                                <div>
                                    <p className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase mb-1">ความพึงพอใจ</p>
                                    <div className="flex text-[#d4a373] gap-0.5">
                                        {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} color={i < review.rating ? "currentColor" : "#666"} />)}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase mb-1">คะแนนเฉลี่ย</p>
                                    <div className="font-sans text-2xl font-bold text-white leading-none">{review.rating}.0</div>
                                </div>
                            </div>

                            {/* Content: Menu & Review */}
                            <div className="pt-2">
                                <h3 className="text-2xl font-bold text-white mb-1 font-sans tracking-tight">{review.name}</h3>
                                <p className="text-xs font-medium text-[#d4a373] mb-4 uppercase tracking-widest">{review.role}</p>

                                <div className="relative pl-4 border-l-2 border-[#d4a373]/30">
                                    <p className="text-sm text-neutral-300 leading-relaxed font-sans italic">
                                        "{review.text}"
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Close Button styling */}
                        <button
                            onClick={(e) => { e.stopPropagation(); setActiveReviewId(null); }}
                            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-neutral-400 hover:bg-white hover:text-black transition-all duration-300 backdrop-blur-sm"
                        >
                            <X size={14} />
                        </button>

                        {/* Decorative bottom gradient */}
                        <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#d4a373] via-white/20 to-transparent opacity-50 rounded-b-xl" />
                    </div>
                );
            })}

            {/* Click outside listener to close */}
            {activeReviewId !== null && (
                <div
                    className="absolute inset-0 z-10"
                    onClick={() => setActiveReviewId(null)}
                />
            )}
        </section>
    );
};

export default ReviewSection;
