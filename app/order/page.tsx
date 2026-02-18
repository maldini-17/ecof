"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Product, OrderItem } from '@/types';
import { ShoppingCart, Plus, Minus, X, Coffee, ChevronRight, Loader2, Edit, View } from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

import { useSearchParams } from 'next/navigation';

export default function OrderPage() {
    const searchParams = useSearchParams();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>('All');
    const [cart, setCart] = useState<{ product: Product; quantity: number; notes: string }[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Table Selection State
    const [tableNo, setTableNo] = useState<string | null>(null);
    const [isTableSelectorOpen, setIsTableSelectorOpen] = useState(true);
    const TABLES = Array.from({ length: 12 }, (_, i) => `T${i + 1}`);

    const handleTableSelect = (t: string) => {
        setTableNo(t);
        setIsTableSelectorOpen(false);
    };

    const [orderSuccess, setOrderSuccess] = useState(false);

    const [isScanPromptOpen, setIsScanPromptOpen] = useState(false);

    // --- Order Tracking State ---
    const [activeOrders, setActiveOrders] = useState<any[]>([]);
    const [showTrackingModal, setShowTrackingModal] = useState(false);

    // Initial load for tracking
    useEffect(() => {
        const storedOrderIds = JSON.parse(localStorage.getItem('activeOrderIds') || '[]');
        if (storedOrderIds.length > 0) {
            fetchActiveOrders(storedOrderIds);
        }
    }, []);

    const fetchActiveOrders = async (orderIds: number[]) => {
        if (!orderIds.length) return;

        try {
            const { data, error } = await supabase
                .from('orders')
                .select(`
                    id,
                    status,
                    created_at,
                    total_price,
                    order_items (
                        id,
                        quantity,
                        products (
                            name,
                            price
                        )
                    )
                `)
                .in('id', orderIds)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setActiveOrders(data || []);
        } catch (error) {
            console.error('Error fetching active orders:', error);
        }
    };

    // Realtime subscription for order updates
    useEffect(() => {
        const channel = supabase
            .channel('orders-tracking')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'orders',
                },
                (payload) => {
                    setActiveOrders((prev) =>
                        prev.map((order) =>
                            order.id === payload.new.id
                                ? { ...order, status: payload.new.status }
                                : order
                        )
                    );
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    useEffect(() => {
        // Save cart to local storage
        localStorage.setItem('coffee_cart', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        const tableFromUrl = searchParams.get('table');
        if (tableFromUrl) {
            setTableNo(tableFromUrl);
            setIsTableSelectorOpen(false);
        }
        fetchProducts();
    }, [searchParams]);

    const fetchProducts = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('available', true)
            .order('category', { ascending: true });

        if (error) {
            console.error('Error fetching menu:', error);
        } else {
            setProducts(data || []);
            const uniqueCats = Array.from(new Set((data || []).map(p => p.category)));
            setCategories(['All', ...uniqueCats]);
        }
        setLoading(false);
    };

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { product, quantity: 1, notes: '' }];
        });
        setIsCartOpen(true);
    };

    const updateQuantity = (productId: number, delta: number) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.product.id === productId) {
                    return { ...item, quantity: Math.max(0, item.quantity + delta) };
                }
                return item;
            }).filter(item => item.quantity > 0);
        });
    };

    const updateNotes = (productId: number, notes: string) => {
        setCart(prev => prev.map(item =>
            item.product.id === productId ? { ...item, notes } : item
        ));
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    const filteredProducts = activeCategory === 'All'
        ? products
        : products.filter(p => p.category === activeCategory);

    // ... (existing code for submitOrder and other functions) ...



    const submitOrder = async () => {
        if (cart.length === 0 || !tableNo) return;
        setSubmitting(true);

        try {
            // 1. Create Order
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    table_no: tableNo,
                    status: 'pending',
                    total_price: totalAmount
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create Order Items
            const orderItems = cart.map(item => ({
                order_id: orderData.id,
                product_id: item.product.id,
                quantity: item.quantity,
                price: item.product.price,
                notes: item.notes
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            // Success
            setCart([]);
            setOrderSuccess(false); // We don't need the full screen success anymore, we use tracking modal
            setIsCartOpen(false);

            // Start Tracking
            // Re-fetch full order specifically to ensure we have the structure needed for state
            const { data: newOrderFull } = await supabase.from('orders').select(`
                id, status, created_at, total_price,
                order_items ( id, quantity, products ( name, price ) )
            `).eq('id', orderData.id).single();

            if (newOrderFull) {
                setActiveOrders(prev => [newOrderFull, ...prev]);

                const currentIds = JSON.parse(localStorage.getItem('activeOrderIds') || '[]');
                const updatedIds = [orderData.id, ...currentIds];
                localStorage.setItem('activeOrderIds', JSON.stringify(updatedIds));
            }

            setShowTrackingModal(true);

            // Optional: Show a toast or small alert
            // alert('Order placed! Track it on the screen.');

        } catch (err: any) {
            console.error('Order failed:', err);
            alert('Failed to place order. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-6">
                    <Coffee size={40} className="text-white" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Order Received!</h1>
                <p className="text-neutral-400 mb-8">
                    Your order for Table {tableNo} has been sent to the kitchen.
                    <br />Sit tight, deliciousness is on the way.
                </p>
                <button
                    onClick={() => setOrderSuccess(false)}
                    className="bg-[#d4a373] text-black px-8 py-3 rounded-full font-bold hover:bg-[#c49363] transition-colors"
                >
                    Order More
                </button>
            </div>
        );
    }

    const getStatusStep = (status: string | null) => {
        if (!status) return 0;
        if (status === 'pending') return 1;
        if (status === 'cooking') return 2;
        if (status === 'served') return 3;
        if (status === 'paid') return 4;
        return 0;
    };

    // Removed global currentStep, it's now calculated per order in map

    return (
        <div className="min-h-screen bg-neutral-950 pb-24">
            {/* Header */}
            <header className="bg-black/50 backdrop-blur-md sticky top-0 z-40 border-b border-white/10 px-4 py-4 flex justify-between items-center">
                <div>
                    <h1 className="text-xl font-bold text-white">E' COFFEE</h1>
                    <button
                        onClick={() => setIsTableSelectorOpen(true)}
                        className="text-xs text-[#d4a373] flex items-center gap-1 hover:text-white transition-colors animate-pulse"
                    >
                        Table: <span className="font-bold underline decoration-dotted underline-offset-4">{tableNo || 'SELECT'}</span>
                        <Edit size={12} />
                    </button>
                </div>
                <button
                    onClick={() => setIsCartOpen(true)}
                    className="relative p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
                >
                    <ShoppingCart size={24} />
                    {totalItems > 0 && (
                        <span className="absolute -top-1 -right-1 bg-[#d4a373] text-black text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                            {totalItems}
                        </span>
                    )}
                </button>
            </header>

            {/* Welcome Banner */}
            {tableNo && (
                <div className="bg-[#d4a373] text-black px-4 py-3 flex justify-between items-center shadow-lg">
                    <div className="flex items-center gap-3">
                        <div className="bg-black/10 p-2 rounded-full">
                            <Coffee size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider opacity-70">CURRENTLY SEATED AT</p>
                            <p className="text-lg font-bold">TABLE {tableNo}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsTableSelectorOpen(true)}
                        className="text-xs underline font-bold hover:opacity-70"
                    >
                        Change
                    </button>
                </div>
            )}

            {/* Scan Prompt Modal (When trying to order without table) */}
            <AnimatePresence>
                {isScanPromptOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6 text-center"
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="max-w-sm w-full relative"
                            >
                                <button
                                    onClick={() => setIsScanPromptOpen(false)}
                                    className="absolute top-0 right-0 p-2 text-neutral-400 hover:text-white"
                                >
                                    <X size={24} />
                                </button>

                                <div className="w-20 h-20 bg-[#d4a373]/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                                    <View size={40} className="text-[#d4a373]" />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">One Last Step!</h2>
                                <p className="text-neutral-400 mb-8">
                                    To confirm your seat and place the order, please <strong>scan the QR code</strong> at your table.
                                </p>

                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-left mb-6">
                                    <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                                        <Coffee size={16} className="text-[#d4a373]" />
                                        Your Cart is Saved
                                    </h4>
                                    <p className="text-xs text-neutral-400">
                                        Don't worry, your items are safe. Scan the QR code, and you'll be brought back here to finish up.
                                    </p>
                                </div>

                                <button
                                    onClick={() => setIsScanPromptOpen(false)}
                                    className="w-full bg-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/20 transition-colors"
                                >
                                    I'll scan it now
                                </button>
                            </motion.div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Categories */}
            <div className="sticky top-[73px] z-30 bg-neutral-950/90 backdrop-blur py-4 overflow-x-auto no-scrollbar border-b border-white/5">
                <div className="flex px-4 gap-3">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all
                                ${activeCategory === cat
                                    ? 'bg-[#d4a373] text-black'
                                    : 'bg-white/5 text-neutral-400 hover:text-white'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Menu Grid */}
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {loading ? (
                    <div className="col-span-full flex justify-center py-20 text-neutral-500">
                        <Loader2 className="animate-spin" />
                    </div>
                ) : (
                    filteredProducts.map(product => (
                        <div key={product.id} className="bg-neutral-900/50 border border-white/5 rounded-xl overflow-hidden flex sm:flex-col">
                            {/* Image */}
                            <div className="relative w-32 sm:w-full h-32 sm:h-48 flex-shrink-0 bg-neutral-800">
                                {product.image ? (
                                    <Image src={product.image} alt={product.name} fill className="object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-neutral-600">
                                        <Coffee size={24} />
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-4 flex flex-col flex-1 justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-bold text-white leading-tight">{product.name}</h3>
                                        <span className="text-[#d4a373] font-bold text-sm ml-2">{product.price}฿</span>
                                    </div>
                                    <p className="text-xs text-neutral-500 line-clamp-2 mb-3">{product.description}</p>
                                </div>
                                <button
                                    onClick={() => addToCart(product)}
                                    className="w-full py-2 bg-white/10 hover:bg-[#d4a373] hover:text-black text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                >
                                    <Plus size={16} />
                                    Add
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Floating Cart Button (Mobile) */}
            <AnimatePresence>
                {!isCartOpen && totalItems > 0 && (
                    <motion.div
                        initial={{ y: 100 }}
                        animate={{ y: 0 }}
                        exit={{ y: 100 }}
                        className="fixed bottom-6 left-4 right-4 z-40"
                    >
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="w-full bg-[#d4a373] text-black p-4 rounded-xl shadow-xl flex justify-between items-center font-bold"
                        >
                            <div className="flex items-center gap-3">
                                <span className="bg-black/20 w-8 h-8 rounded-full flex items-center justify-center text-sm">
                                    {totalItems}
                                </span>
                                <span>View Cart</span>
                            </div>
                            <span>{totalAmount.toLocaleString()} THB</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FLOATING STATUS BANNER - COMPACT */}
            {activeOrders.length > 0 && !showTrackingModal && (
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="fixed bottom-24 right-4 z-40"
                >
                    <button
                        onClick={() => setShowTrackingModal(true)}
                        className="bg-[#d4a373] text-black px-4 py-3 rounded-full shadow-lg shadow-orange-900/20 flex items-center gap-3 hover:scale-105 transition-transform"
                    >
                        <div className="bg-black/10 p-1.5 rounded-full relative">
                            <Coffee size={16} className="animate-bounce" />
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                                {activeOrders.length}
                            </span>
                        </div>
                        <div className="flex flex-col items-start leading-none">
                            <span className="text-[10px] uppercase font-bold opacity-70">Active Orders</span>
                            <span className="text-xs font-bold capitalize">Track Status</span>
                        </div>
                    </button>
                </motion.div>
            )}

            {/* TRACKING MODAL */}
            <AnimatePresence>
                {showTrackingModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
                        onClick={() => setShowTrackingModal(false)}
                    >
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            className="bg-[#1a1a1a] w-full max-w-md rounded-3xl p-6 border border-white/10 max-h-[85vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <span className="w-1 h-6 bg-[#d4a373] rounded-full mr-2"></span>
                                    Order Tracking
                                </h3>
                                <button onClick={() => setShowTrackingModal(false)} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            {activeOrders.length === 0 ? (
                                <div className="text-center py-12 flex flex-col items-center">
                                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 text-neutral-600">
                                        <Coffee size={32} />
                                    </div>
                                    <p className="text-neutral-500 font-medium">No active orders</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {activeOrders.map((order) => {
                                        const currentStep = getStatusStep(order.status);
                                        return (
                                            <div key={order.id} className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden shadow-lg shadow-black/50">
                                                {/* Card Header */}
                                                <div className="bg-white/5 px-4 py-3 flex justify-between items-center border-b border-white/5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#d4a373]/20 flex items-center justify-center text-[#d4a373] font-bold text-xs border border-[#d4a373]/20">
                                                            #{order.id}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Order ID</span>
                                                            <span className="text-xs text-white font-mono">
                                                                {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border
                                                        ${order.status === 'served' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                            order.status === 'cooking' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                                                                'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`
                                                    }>
                                                        {order.status}
                                                    </div>
                                                </div>

                                                <div className="p-4">
                                                    {/* Progress Steps */}
                                                    <div className="relative flex justify-between items-center mb-6 px-2 mt-2">
                                                        {/* Line Background */}
                                                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/10 -z-10 -translate-y-1/2 rounded-full" />
                                                        {/* Progress Line */}
                                                        <div
                                                            className="absolute top-1/2 left-0 h-0.5 bg-[#d4a373] -z-10 -translate-y-1/2 transition-all duration-700 ease-out rounded-full"
                                                            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
                                                        />

                                                        {[1, 2, 3].map((step) => {
                                                            const isActive = currentStep >= step;
                                                            const isCurrent = currentStep === step;
                                                            const label = step === 1 ? 'Received' : step === 2 ? 'Cooking' : 'Served';

                                                            return (
                                                                <div key={step} className="flex flex-col items-center group">
                                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 z-10 
                                                                        ${isActive
                                                                            ? 'bg-[#d4a373] text-black shadow-[0_0_10px_rgba(212,163,115,0.4)] scale-110'
                                                                            : 'bg-neutral-800 text-neutral-600 border border-white/5'}`
                                                                    }>
                                                                        {step === 1 && <span className={isActive ? "animate-pulse" : ""}>1</span>}
                                                                        {step === 2 && <span className={isActive ? "animate-bounce" : ""}>2</span>}
                                                                        {step === 3 && <span>3</span>}
                                                                    </div>
                                                                    <span className={`text-[9px] mt-2 font-bold uppercase tracking-wider transition-colors duration-300
                                                                        ${isActive ? 'text-[#d4a373]' : 'text-neutral-600'}`}>
                                                                        {label}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>

                                                    {/* Items List */}
                                                    <div className="bg-black/20 rounded-xl p-3 space-y-2 mb-3">
                                                        {order.order_items?.map((item: any) => (
                                                            <div key={item.id} className="flex justify-between items-center text-xs group">
                                                                <div className="flex items-center text-white/90">
                                                                    <span className="w-5 h-5 bg-white/10 rounded flex items-center justify-center text-[10px] font-bold text-[#d4a373] mr-3 group-hover:bg-[#d4a373] group-hover:text-black transition-colors">
                                                                        {item.quantity}
                                                                    </span>
                                                                    <span className="font-medium text-neutral-300 group-hover:text-white transition-colors">
                                                                        {item.products?.name}
                                                                    </span>
                                                                </div>
                                                                <span className="text-neutral-500 font-mono group-hover:text-[#d4a373] transition-colors">
                                                                    {(item.products?.price * item.quantity).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* Order Total */}
                                                    <div className="flex justify-between items-center pt-2">
                                                        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Order Total</span>
                                                        <span className="text-sm font-bold text-[#d4a373] font-mono">
                                                            {order.total_price.toLocaleString()} <span className="text-[10px] text-neutral-500">THB</span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {activeOrders.length > 0 && (
                                <div className="mt-6 pt-4 border-t border-white/10">
                                    <div className="flex justify-between items-end">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-neutral-500 font-bold uppercase tracking-wider mb-1">Grand Total</span>
                                            <span className="text-[10px] text-neutral-600">All active orders</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-2xl font-bold text-[#d4a373] font-mono block leading-none">
                                                {activeOrders.reduce((sum, order) => sum + (order.total_price || 0), 0).toLocaleString()}
                                            </span>
                                            <span className="text-[10px] text-[#d4a373]/50 font-bold uppercase tracking-widest">THB</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setShowTrackingModal(false)}
                                        className="w-full mt-6 bg-[#d4a373] hover:bg-[#c49363] text-black font-bold py-4 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-orange-900/10 flex items-center justify-center gap-2 group"
                                    >
                                        <span>Close Tracking</span>
                                        <div className="w-5 h-5 bg-black/10 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform">
                                            <X size={12} />
                                        </div>
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cart Modal */}
            <AnimatePresence>
                {isCartOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCartOpen(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] rounded-t-3xl z-50 max-h-[90vh] flex flex-col border-t border-white/10"
                        >
                            {/* Handle Bar */}
                            <div className="w-full flex justify-center pt-3 pb-1" onClick={() => setIsCartOpen(false)}>
                                <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                            </div>

                            <div className="p-6 flex-1 overflow-y-auto">
                                <h2 className="text-2xl font-bold text-white mb-6">Your Order</h2>

                                {cart.length === 0 ? (
                                    <div className="text-center py-10 text-neutral-500">
                                        <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
                                        <p>Your cart is empty</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {cart.map((item) => (
                                            <div key={item.product.id} className="flex flex-col gap-3 pb-4 border-b border-white/5 last:border-0 last:pb-0">
                                                <div className="flex gap-4">
                                                    <div className="relative w-20 h-20 bg-black/50 rounded-lg overflow-hidden flex-shrink-0">
                                                        {item.product.image && (
                                                            <Image src={item.product.image} alt={item.product.name} fill className="object-cover" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between mb-1">
                                                            <h3 className="font-medium text-white">{item.product.name}</h3>
                                                            <span className="text-white font-bold">{item.product.price * item.quantity}฿</span>
                                                        </div>
                                                        <p className="text-xs text-neutral-500 mb-3">{item.product.description}</p>

                                                        <div className="flex items-center gap-4">
                                                            <div className="flex items-center gap-3 bg-black/50 rounded-full px-2 py-1 border border-white/5">
                                                                <button
                                                                    onClick={() => updateQuantity(item.product.id, -1)}
                                                                    className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
                                                                >
                                                                    <Minus size={12} />
                                                                </button>
                                                                <span className="text-sm font-medium w-4 text-center text-white">{item.quantity}</span>
                                                                <button
                                                                    onClick={() => updateQuantity(item.product.id, 1)}
                                                                    className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
                                                                >
                                                                    <Plus size={12} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <input
                                                    type="text"
                                                    placeholder="Add notes (e.g. less sweet, no ice)..."
                                                    value={item.notes || ''}
                                                    onChange={(e) => updateNotes(item.product.id, e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#d4a373] transition-colors"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="p-6 border-t border-white/10 bg-neutral-900 safe-bottom">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-neutral-400">Total</span>
                                    <span className="text-3xl font-bold text-[#d4a373]">{totalAmount.toLocaleString()} THB</span>
                                </div>
                                <button
                                    onClick={() => {
                                        if (tableNo) {
                                            submitOrder();
                                        } else {
                                            setIsCartOpen(false);
                                            setIsScanPromptOpen(true);
                                        }
                                    }}
                                    disabled={submitting || cart.length === 0}
                                    className="w-full bg-[#d4a373] text-black py-4 rounded-xl font-bold text-lg hover:bg-[#c49363] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {submitting ? <Loader2 className="animate-spin" /> : (tableNo ? 'Place Order' : 'Review & Place Order')}
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
