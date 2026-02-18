"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { RoastLevel } from '@/types';
import { Plus, Edit, Trash2, X, Upload, Save, Loader2, List } from 'lucide-react';
import Image from 'next/image';

export default function BrewingManagement() {
    const [roastLevels, setRoastLevels] = useState<RoastLevel[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentRoast, setCurrentRoast] = useState<Partial<RoastLevel>>({
        specs: []
    });
    const [uploading, setUploading] = useState(false);

    // Fetch Data
    const fetchRoastLevels = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('roast_levels')
            .select('*')
            .order('id', { ascending: true });

        if (error) {
            console.error('Error fetching roast levels:', error);
        } else {
            setRoastLevels(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                // Redirect to login if not authenticated
                window.location.href = '/admin/login';
            } else {
                console.log("Active session user:", session.user.email);
                fetchRoastLevels();
            }
            setLoading(false);
        };

        checkSession();
    }, []);

    // Form Handling
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setCurrentRoast(prev => ({ ...prev, [name]: value }));
    };

    // Specs Handling (Array of strings)
    const handleAddSpec = () => {
        const specs = currentRoast.specs || [];
        setCurrentRoast(prev => ({ ...prev, specs: [...specs, ""] }));
    };

    const handleSpecChange = (index: number, value: string) => {
        const specs = [...(currentRoast.specs || [])];
        specs[index] = value;
        setCurrentRoast(prev => ({ ...prev, specs }));
    };

    const handleRemoveSpec = (index: number) => {
        const specs = [...(currentRoast.specs || [])];
        specs.splice(index, 1);
        setCurrentRoast(prev => ({ ...prev, specs }));
    };

    // Image Upload
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        setUploading(true);

        // Upload to Supabase Storage ('brewing' bucket)
        const { error: uploadError } = await supabase.storage
            .from('brewing')
            .upload(filePath, file);

        if (uploadError) {
            console.error('Error uploading image:', uploadError);
            alert('Error uploading image: ' + uploadError.message);
            setUploading(false);
            return;
        }

        // Get Public URL
        const { data: { publicUrl } } = supabase.storage
            .from('brewing')
            .getPublicUrl(filePath);

        setCurrentRoast(prev => ({ ...prev, image: publicUrl }));
        setUploading(false);
    };

    // Save (Create/Update)
    const handleSave = async () => {
        if (!currentRoast.title) return alert('Title is required');

        const { id, created_at, ...roastData } = currentRoast;

        console.log('Saving roast data:', roastData);

        if (id) {
            // Update
            const { error } = await supabase
                .from('roast_levels')
                .update(roastData)
                .eq('id', id);

            if (error) {
                console.error('Error updating:', JSON.stringify(error, null, 2));
                alert('Error updating: ' + error.message);
            }
        } else {
            // Create
            const { error } = await supabase
                .from('roast_levels')
                .insert([roastData]);

            if (error) {
                console.error('Error creating:', JSON.stringify(error, null, 2));
                alert('Error creating: ' + error.message);
            }
        }

        setIsEditing(false);
        setCurrentRoast({ specs: [] });
        fetchRoastLevels();
    };

    // Delete
    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this roast level?')) return;

        const { error } = await supabase
            .from('roast_levels')
            .delete()
            .eq('id', id);

        if (error) console.error('Error deleting:', error);
        else fetchRoastLevels();
    };

    const openEdit = (roast: RoastLevel) => {
        setCurrentRoast(roast);
        setIsEditing(true);
    };

    const openCreate = () => {
        setCurrentRoast({ specs: ["", "", ""] }); // Default 3 empty specs
        setIsEditing(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Roasting Process</h1>
                    <p className="text-neutral-400">Manage your roasting timeline and details.</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-[#d4a373] text-black px-4 py-2 rounded-lg hover:bg-[#c49363] transition-colors font-medium"
                >
                    <Plus size={20} />
                    Add New Stage
                </button>
            </div>

            {/* List View */}
            {loading ? (
                <div className="text-center py-20 text-neutral-500">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {roastLevels.map((roast) => (
                        <div key={roast.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-[#d4a373]/50 transition-colors group">
                            <div className="relative h-48 w-full bg-black/50">
                                {roast.image ? (
                                    <Image src={roast.image} alt={roast.title} fill className="object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-neutral-600">No Image</div>
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                    <button
                                        onClick={() => openEdit(roast)}
                                        className="p-2 bg-white/10 rounded-full hover:bg-white text-white hover:text-black transition-colors"
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(roast.id)}
                                        className="p-2 bg-red-500/10 rounded-full hover:bg-red-500 text-red-500 hover:text-white transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="text-lg font-bold text-white mb-1">{roast.title}</h3>
                                <p className="text-sm text-neutral-400 line-clamp-2 mb-3">{roast.description}</p>
                                <div className="space-y-1">
                                    {roast.specs?.slice(0, 2).map((spec, i) => (
                                        <div key={i} className="flex items-center gap-2 text-xs text-neutral-500">
                                            <span className="w-1 h-1 rounded-full bg-[#d4a373]" />
                                            {spec}
                                        </div>
                                    ))}
                                    {roast.specs && roast.specs.length > 2 && (
                                        <p className="text-xs text-neutral-600 italic">+{roast.specs.length - 2} more specs...</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Edit Modal */}
            {isEditing && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center sticky top-0 bg-[#1a1a1a] z-10">
                            <h2 className="text-xl font-bold text-white">
                                {currentRoast.id ? 'Edit Stage' : 'Add New Stage'}
                            </h2>
                            <button onClick={() => setIsEditing(false)} className="text-neutral-400 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Image Upload */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-neutral-400">Stage Image</label>
                                <div className="flex items-center gap-4">
                                    <div className="relative w-24 h-24 bg-black/50 rounded-lg border border-white/10 overflow-hidden flex-shrink-0">
                                        {currentRoast.image ? (
                                            <Image src={currentRoast.image} alt="Preview" fill className="object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-neutral-600">
                                                <Upload size={24} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="block w-full text-sm text-neutral-400
                                                file:mr-4 file:py-2 file:px-4
                                                file:rounded-full file:border-0
                                                file:text-sm file:font-semibold
                                                file:bg-white/10 file:text-white
                                                hover:file:bg-white/20
                                                cursor-pointer"
                                        />
                                        <p className="text-xs text-neutral-500 mt-2">Recommended: Square Aspect Ratio (1:1), PNG/JPG</p>
                                        {uploading && <p className="text-xs text-[#d4a373] mt-1 animate-pulse">Uploading...</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Basic Info */}
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={currentRoast.title || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                        placeholder="e.g. Medium Roast"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">Description</label>
                                    <textarea
                                        name="description"
                                        value={currentRoast.description || ''}
                                        onChange={handleInputChange}
                                        rows={3}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                        placeholder="Brief description of this stage..."
                                    />
                                </div>
                            </div>

                            {/* Specs (Dynamic List) */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium text-neutral-400">Specifications</label>
                                    <button
                                        onClick={handleAddSpec}
                                        type="button"
                                        className="text-xs flex items-center gap-1 text-[#d4a373] hover:text-[#c49363]"
                                    >
                                        <Plus size={14} /> Add Spec
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {currentRoast.specs?.map((spec, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <span className="text-neutral-600 text-xs w-4 text-center">{index + 1}</span>
                                            <input
                                                type="text"
                                                value={spec}
                                                onChange={(e) => handleSpecChange(index, e.target.value)}
                                                className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                                placeholder="e.g. Temp: 210°C - 219°C"
                                            />
                                            <button
                                                onClick={() => handleRemoveSpec(index)}
                                                className="p-2 text-neutral-500 hover:text-red-500 transition-colors"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                    {(!currentRoast.specs || currentRoast.specs.length === 0) && (
                                        <p className="text-xs text-neutral-600 italic text-center py-2">No specifications added yet.</p>
                                    )}
                                </div>
                            </div>

                        </div>

                        <div className="p-6 border-t border-white/10 bg-[#1a1a1a] flex justify-end gap-3 sticky bottom-0">
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-4 py-2 text-neutral-400 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={uploading}
                                className="bg-[#d4a373] text-black px-6 py-2 rounded-lg hover:bg-[#c49363] transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {uploading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
