"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Product } from '@/types';
import { Plus, Edit, Trash2, X, Upload, Save, Loader2, DollarSign, Coffee } from 'lucide-react';
import Image from 'next/image';

export default function ProductManagement() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({
        available: true,
        category: 'Coffee'
    });
    const [uploading, setUploading] = useState(false);

    // Fetch Products
    const fetchProducts = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('category', { ascending: true })
            .order('name', { ascending: true });

        if (error) {
            console.error('Error fetching products:', error);
            alert('Error fetching products: ' + error.message);
        } else {
            setProducts(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Form Handling
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCurrentProduct(prev => ({ ...prev, [name]: value }));
    };

    const handleToggleAvailable = () => {
        setCurrentProduct(prev => ({ ...prev, available: !prev.available }));
    };

    // Image Upload
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        setUploading(true);

        const { error: uploadError } = await supabase.storage
            .from('products')
            .upload(filePath, file);

        if (uploadError) {
            console.error('Error uploading image:', uploadError);
            alert('Error uploading image: ' + uploadError.message);
            setUploading(false);
            return;
        }

        const { data: { publicUrl } } = supabase.storage
            .from('products')
            .getPublicUrl(filePath);

        setCurrentProduct(prev => ({ ...prev, image: publicUrl }));
        setUploading(false);
    };

    // Save (Create/Update)
    const handleSave = async () => {
        if (!currentProduct.name || !currentProduct.price) return alert('Name and Price are required');

        const { id, ...productData } = currentProduct;

        if (id) {
            // Update
            const { error } = await supabase
                .from('products')
                .update(productData)
                .eq('id', id);

            if (error) {
                console.error('Error updating:', error);
                alert('Error updating: ' + error.message);
            }
        } else {
            // Create
            const { error } = await supabase
                .from('products')
                .insert([productData]);

            if (error) {
                console.error('Error creating:', error);
                alert('Error creating: ' + error.message);
            }
        }

        setIsEditing(false);
        setCurrentProduct({ available: true, category: 'Coffee' });
        fetchProducts();
    };

    // Delete
    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this product?')) return;

        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting:', error);
            alert('Error deleting: ' + error.message);
        } else {
            fetchProducts();
        }
    };

    const openEdit = (product: Product) => {
        setCurrentProduct(product);
        setIsEditing(true);
    };

    const openCreate = () => {
        setCurrentProduct({ available: true, category: 'Coffee' });
        setIsEditing(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Menu Management</h1>
                    <p className="text-neutral-400">Add or edit items for the digital menu.</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-[#d4a373] text-black px-4 py-2 rounded-lg hover:bg-[#c49363] transition-colors font-medium"
                >
                    <Plus size={20} />
                    Add Product
                </button>
            </div>

            {/* List View */}
            {loading ? (
                <div className="text-center py-20 text-neutral-500">Loading Menu...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <div key={product.id} className={`bg-neutral-900 border ${product.available ? 'border-white/10' : 'border-red-500/30'} rounded-xl overflow-hidden hover:border-[#d4a373]/50 transition-colors group relative`}>
                            {!product.available && (
                                <div className="absolute top-2 right-2 z-10 bg-red-500 text-white text-xs px-2 py-1 rounded font-bold">SOLD OUT</div>
                            )}
                            <div className="relative h-48 w-full bg-black/50">
                                {product.image ? (
                                    <Image src={product.image} alt={product.name} fill className="object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-neutral-600">
                                        <Coffee size={32} />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                    <button
                                        onClick={() => openEdit(product)}
                                        className="p-2 bg-white/10 rounded-full hover:bg-white text-white hover:text-black transition-colors"
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        className="p-2 bg-red-500/10 rounded-full hover:bg-red-500 text-red-500 hover:text-white transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            <div className="p-4">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="text-lg font-bold text-white line-clamp-1">{product.name}</h3>
                                    <span className="text-[#d4a373] font-bold whitespace-nowrap">{product.price.toLocaleString()} THB</span>
                                </div>
                                <p className="text-xs text-[#d4a373]/80 mb-2 uppercase tracking-wide">{product.category}</p>
                                <p className="text-sm text-neutral-400 line-clamp-2">{product.description || 'No description'}</p>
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
                                {currentProduct.id ? 'Edit Product' : 'Add New Product'}
                            </h2>
                            <button onClick={() => setIsEditing(false)} className="text-neutral-400 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Image Upload */}
                            <div className="flex items-start gap-4">
                                <div className="relative w-32 h-32 bg-black/50 rounded-lg border border-white/10 overflow-hidden flex-shrink-0">
                                    {currentProduct.image ? (
                                        <Image src={currentProduct.image} alt="Preview" fill className="object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-neutral-600">
                                            <Upload size={24} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 space-y-3">
                                    <label className="text-sm font-medium text-neutral-400">Product Image</label>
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
                                    {uploading && <p className="text-xs text-[#d4a373] animate-pulse">Uploading...</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">Product Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={currentProduct.name || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                        placeholder="e.g. Iced Latte"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">Category</label>
                                    <select
                                        name="category"
                                        value={currentProduct.category}
                                        onChange={handleInputChange}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                    >
                                        <option value="Coffee">Coffee</option>
                                        <option value="Non-Coffee">Non-Coffee</option>
                                        <option value="Bakery">Bakery</option>
                                        <option value="Dessert">Dessert</option>
                                        <option value="Food">Food</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-400 mb-1">Price (THB)</label>
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                                            <DollarSign size={16} />
                                        </div>
                                        <input
                                            type="number"
                                            name="price"
                                            value={currentProduct.price || ''}
                                            onChange={handleInputChange}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-end">
                                    <label className="flex items-center gap-3 cursor-pointer select-none">
                                        <div className={`w-12 h-6 rounded-full p-1 transition-colors ${currentProduct.available ? 'bg-[#d4a373]' : 'bg-neutral-700'}`} onClick={handleToggleAvailable}>
                                            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${currentProduct.available ? 'translate-x-6' : 'translate-x-0'}`} />
                                        </div>
                                        <span className="text-white font-medium">Available</span>
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-neutral-400 mb-1">Description</label>
                                <textarea
                                    name="description"
                                    value={currentProduct.description || ''}
                                    onChange={handleInputChange}
                                    rows={3}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#d4a373] transition-colors"
                                    placeholder="Describe the product..."
                                />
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
                                Save Product
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
