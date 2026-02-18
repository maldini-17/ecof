"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Bean } from '@/types';
import { Trash2, Plus, Edit } from 'lucide-react';
import Image from 'next/image';

export default function BeanManagement() {
    const [beans, setBeans] = useState<Bean[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    // Form State
    const [newBean, setNewBean] = useState<Partial<Bean>>({
        name: '',
        description: '',
        color: '#d4a373',
        roast_level: 'Medium',
        stats: {
            left: [
                { name: "Acidity", value: 50 },
                { name: "Sweetness", value: 50 },
                { name: "Bitterness", value: 50 },
            ],
            right: [
                { name: "Aroma", value: 50 },
                { name: "Body", value: 50 },
                { name: "Aftertaste", value: 50 },
            ]
        }
    });

    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                window.location.href = '/admin/login';
            } else {
                fetchBeans();
            }
        };
        checkSession();
    }, []);

    const fetchBeans = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('beans').select('*').order('created_at', { ascending: true });
        if (data) setBeans(data);
        if (error) console.error('Error fetching beans:', error);
        setLoading(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this bean?')) return;
        const { error } = await supabase.from('beans').delete().eq('id', id);
        if (!error) fetchBeans();
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: keyof Bean) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage.from('beans').upload(filePath, file);

        if (uploadError) {
            alert('Error uploading image: ' + uploadError.message);
        } else {
            const { data } = supabase.storage.from('beans').getPublicUrl(filePath);
            setNewBean(prev => ({ ...prev, [field]: data.publicUrl }));
        }
    };

    const handleAddBean = async (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, we would handle image uploads here first
        // For now, we'll use placeholder images if not provided
        const beanToSave = {
            ...newBean,
            image_main: newBean.image_main || '/92.png', // Default placeholder
            top_img: newBean.top_img || '/89.png',
            bot_img: newBean.bot_img || '/94.png',
        };

        const { error } = await supabase.from('beans').insert([beanToSave]);
        if (error) {
            alert('Error adding bean: ' + error.message);
        } else {
            setIsAdding(false);
            fetchBeans();
            // Reset form
            setNewBean({
                name: '', description: '', color: '#d4a373', roast_level: 'Medium',
                stats: { left: [{ name: "Acidity", value: 50 }, { name: "Sweetness", value: 50 }, { name: "Bitterness", value: 50 }], right: [{ name: "Aroma", value: 50 }, { name: "Body", value: 50 }, { name: "Aftertaste", value: 50 }] }
            });
        }
    };

    return (
        <div className="space-y-8 text-white">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Bean Management</h1>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 bg-[#d4a373] text-black px-4 py-2 rounded-lg font-bold hover:bg-[#c59060] transition-colors"
                >
                    {isAdding ? 'Cancel' : <><Plus size={20} /> Add New Bean</>}
                </button>
            </div>

            {/* ADD FORM */}
            {isAdding && (
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 mb-8">
                    <h3 className="text-xl font-bold mb-4">Add New Bean</h3>
                    <form onSubmit={handleAddBean} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Bean Name</label>
                                <input
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    value={newBean.name}
                                    onChange={e => setNewBean({ ...newBean, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Roast Level</label>
                                <select
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    value={newBean.roast_level}
                                    onChange={e => setNewBean({ ...newBean, roast_level: e.target.value })}
                                >
                                    <option value="Light">Light Roast</option>
                                    <option value="Medium">Medium Roast</option>
                                    <option value="Dark">Dark Roast</option>
                                </select>
                            </div>
                            {/* Image Uploads */}
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Main Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white text-xs"
                                    onChange={e => handleImageUpload(e, 'image_main')}
                                />
                                {newBean.image_main && <p className="text-xs text-green-400 mt-1">Uploaded</p>}
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Top Floating Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white text-xs"
                                    onChange={e => handleImageUpload(e, 'top_img')}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Bottom Floating Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white text-xs"
                                    onChange={e => handleImageUpload(e, 'bot_img')}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Description</label>
                                <textarea
                                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white"
                                    rows={3}
                                    value={newBean.description}
                                    onChange={e => setNewBean({ ...newBean, description: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-neutral-400 mb-1">Theme Color (Hex)</label>
                                <input
                                    type="color"
                                    className="w-full h-10 bg-transparent border border-white/10 rounded cursor-pointer"
                                    value={newBean.color}
                                    onChange={e => setNewBean({ ...newBean, color: e.target.value })}
                                />
                            </div>
                        </div>
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded mt-4">
                            Save Bean
                        </button>
                    </form>
                </div>
            )}

            {/* LIST */}
            {loading ? (
                <p>Loading beans...</p>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {beans.map(bean => (
                        <div key={bean.id} className="bg-white/5 p-4 rounded-xl border border-white/10 flex items-center gap-4">
                            {/* Simple Image Placeholder or Actual Image */}
                            <div className="w-16 h-16 bg-neutral-800 rounded-lg flex items-center justify-center overflow-hidden relative">
                                {bean.image_main ? (
                                    <Image src={bean.image_main} alt={bean.name} fill className="object-cover" />
                                ) : (
                                    <span className="text-xs text-neutral-500">No Img</span>
                                )}
                            </div>

                            <div className="flex-1">
                                <h3 className="font-bold text-lg">{bean.name}</h3>
                                <p className="text-neutral-400 text-sm">{bean.description}</p>
                                <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-white/10 text-white/70 border border-white/5">
                                    {bean.roast_level}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-white/10 rounded text-blue-400">
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(bean.id)}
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
