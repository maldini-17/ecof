"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Review } from '@/types';
import { Trash2, Plus, Star } from 'lucide-react';

export default function ReviewManagement() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    // Form State
    const [newReview, setNewReview] = useState<Partial<Review>>({
        name: '',
        role: '',
        rating: 5,
        text: '',
        position_x: 50,
        position_y: 50
    });

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
        if (data) setReviews(data);
        if (error) console.error('Error fetching reviews:', error);
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this review?')) return;
        const { error } = await supabase.from('reviews').delete().eq('id', id);
        if (!error) fetchReviews();
    };

    const handleAddReview = async (e: React.FormEvent) => {
        e.preventDefault();
        const { error } = await supabase.from('reviews').insert([newReview]);
        if (error) {
            alert('Error adding review: ' + error.message);
        } else {
            setIsAdding(false);
            fetchReviews();
            setNewReview({ name: '', role: '', rating: 5, text: '', position_x: 50, position_y: 50 });
        }
    };

    return (
        <div className="space-y-8 text-white">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Review Management</h1>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 bg-[#d4a373] text-black px-4 py-2 rounded-lg font-bold hover:bg-[#c59060] transition-colors"
                >
                    {isAdding ? 'Cancel' : <><Plus size={20} /> Add New Review</>}
                </button>
            </div>

            {/* ADD FORM */}
            {isAdding && (
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 mb-8">
                    <h3 className="text-xl font-bold mb-4">Add New Review</h3>
                    <form onSubmit={handleAddReview} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Customer Name</label>
                                <input
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    value={newReview.name}
                                    onChange={e => setNewReview({ ...newReview, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Role / Title</label>
                                <input
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    value={newReview.role}
                                    onChange={e => setNewReview({ ...newReview, role: e.target.value })}
                                    required
                                    placeholder="e.g. The Classic"
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Rating (1-5)</label>
                                <input
                                    type="number" min="1" max="5"
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    value={newReview.rating}
                                    onChange={e => setNewReview({ ...newReview, rating: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Review Text</label>
                                <textarea
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    rows={3}
                                    value={newReview.text}
                                    onChange={e => setNewReview({ ...newReview, text: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Position X (%)</label>
                                <input
                                    type="range" min="0" max="100"
                                    className="w-full cursor-pointer accent-[#d4a373]"
                                    value={newReview.position_x}
                                    onChange={e => setNewReview({ ...newReview, position_x: parseInt(e.target.value) })}
                                />
                                <div className="text-right text-xs text-neutral-500">{newReview.position_x}%</div>
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Position Y (%)</label>
                                <input
                                    type="range" min="0" max="100"
                                    className="w-full cursor-pointer accent-[#d4a373]"
                                    value={newReview.position_y}
                                    onChange={e => setNewReview({ ...newReview, position_y: parseInt(e.target.value) })}
                                />
                                <div className="text-right text-xs text-neutral-500">{newReview.position_y}%</div>
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded mt-4">
                            Save Review
                        </button>
                    </form>
                </div>
            )}

            {/* LIST */}
            {loading ? (
                <p>Loading reviews...</p>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {reviews.map(review => (
                        <div key={review.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-start gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-bold text-lg">{review.name}</h3>
                                    <span className="text-[#d4a373] flex items-center text-sm"><Star size={14} fill="currentColor" /> {review.rating}</span>
                                </div>
                                <p className="text-xs text-[#d4a373] uppercase tracking-widest mb-2">{review.role}</p>
                                <p className="text-neutral-400 text-sm italic">"{review.text}"</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleDelete(review.id)}
                                    className="p-2 hover:bg-red-500/10 rounded text-red-400"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
