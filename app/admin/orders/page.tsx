"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Order } from '@/types';
import { Clock, ChefHat, CheckCircle, XCircle, Search, Filter, RefreshCcw } from 'lucide-react';

export default function KitchenMonitor() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('active'); // active, all, history
    const audioRef = React.useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Create audio instance
        audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');

        fetchOrders();

        // Realtime Subscription
        const channel = supabase
            .channel('kitchen-orders')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'orders' },
                (payload) => {
                    console.log('New Order!', payload);
                    // Play sound
                    audioRef.current?.play().catch(e => console.error("Audio play failed", e));
                    // Alert visually
                    alert("🔔 New Order Received!");
                    fetchOrders();
                }
            )
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'orders' },
                (payload) => {
                    fetchOrders();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const fetchOrders = async () => {
        // Fetch orders joined with items and products
        // Supabase JS client doesn't support deep modulation easily without setup, 
        // so we might need two queries or a view.
        // For now let's try standard relational query if foreign keys are set up.

        const { data, error } = await supabase
            .from('orders')
            .select(`
                *,
                items:order_items (
                    *,
                    product:products(*)
                )
            `)
            .order('created_at', { ascending: false }); // Newest first

        if (error) {
            console.error('Error fetching orders:', error);
        } else {
            setOrders(data || []);
            setLoading(false);
        }
    };

    const updateStatus = async (orderId: number, newStatus: string) => {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);

        if (error) {
            alert('Error updating status');
        } else {
            // Optimistic update or wait for realtime
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o));
        }
    };

    // Filter logic
    const filteredOrders = orders.filter(order => {
        if (filterStatus === 'active') return ['pending', 'cooking'].includes(order.status);
        if (filterStatus === 'history') return ['served', 'paid', 'cancelled'].includes(order.status);
        return true;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50';
            case 'cooking': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
            case 'served': return 'bg-green-500/20 text-green-500 border-green-500/50';
            case 'cancelled': return 'bg-red-500/20 text-red-500 border-red-500/50';
            case 'paid': return 'bg-neutral-500/20 text-neutral-500 border-neutral-500/50';
            default: return 'bg-white/10 text-white border-white/10';
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        Kitchen Monitor
                        <div className="flex gap-2 text-xs">
                            <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-green-500 font-normal">Live</span>
                        </div>
                    </h1>
                    <p className="text-neutral-400">Real-time incoming orders.</p>
                </div>

                <div className="flex bg-white/5 rounded-lg p-1 border border-white/10">
                    <button
                        onClick={() => setFilterStatus('active')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${filterStatus === 'active' ? 'bg-[#d4a373] text-black shadow-lg' : 'text-neutral-400 hover:text-white'}`}
                    >
                        Active Orders
                    </button>
                    <button
                        onClick={() => setFilterStatus('all')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${filterStatus === 'all' ? 'bg-[#d4a373] text-black shadow-lg' : 'text-neutral-400 hover:text-white'}`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilterStatus('history')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${filterStatus === 'history' ? 'bg-[#d4a373] text-black shadow-lg' : 'text-neutral-400 hover:text-white'}`}
                    >
                        History
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex-1 flex items-center justify-center text-neutral-500">Connecting to Kitchen...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pb-20">
                    {filteredOrders.length === 0 ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 text-neutral-600 border-2 border-dashed border-white/10 rounded-2xl">
                            <Clock size={48} className="mb-4 opacity-50" />
                            <p>No active orders at the moment.</p>
                        </div>
                    ) : (
                        filteredOrders.map(order => (
                            <div key={order.id} className={`bg-neutral-900 border border-white/10 rounded-xl overflow-hidden flex flex-col shadow-xl ${order.status === 'pending' ? 'ring-2 ring-yellow-500/50' : ''}`}>
                                {/* Card Header */}
                                <div className={`p-4 flex justify-between items-center border-b border-white/5 ${order.status === 'pending' ? 'bg-yellow-500/10' : 'bg-white/5'}`}>
                                    <div className="flex items-center gap-3">
                                        <div className="bg-white/10 p-2 rounded-lg font-mono font-bold text-xl text-white">
                                            {order.table_no}
                                        </div>
                                        <div className="text-xs text-neutral-400">
                                            <p>Order #{order.id}</p>
                                            <p>{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </span>
                                </div>

                                {/* Items List */}
                                <div className="p-4 flex-1 space-y-3">
                                    {order.items?.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-start text-sm">
                                            <div className="flex gap-3">
                                                <span className="font-bold text-[#d4a373] w-6 text-center bg-[#d4a373]/10 rounded h-6 flex items-center justify-center">
                                                    {item.quantity}x
                                                </span>
                                                <div>
                                                    <p className="text-white font-medium">{item.product?.name || 'Unknown Product'}</p>
                                                    {item.notes && (
                                                        <p className="text-xs text-neutral-500 italic mt-0.5">"{item.notes}"</p>
                                                    )}
                                                </div>
                                            </div>
                                            <span className="text-neutral-500 text-xs">
                                                {(item.price * item.quantity).toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Total & Actions */}
                                <div className="p-4 bg-black/20 border-t border-white/10 mt-auto">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-neutral-400 text-sm">Total</span>
                                        <span className="text-xl font-bold text-white">{order.total_price.toLocaleString()} ฿</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        {order.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => updateStatus(order.id, 'cancelled')}
                                                    className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg text-sm font-medium transition-colors border border-red-500/20"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => updateStatus(order.id, 'cooking')}
                                                    className="px-4 py-2 bg-blue-500 text-white hover:bg-blue-600 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                                >
                                                    <ChefHat size={16} />
                                                    Start Cooking
                                                </button>
                                            </>
                                        )}

                                        {order.status === 'cooking' && (
                                            <button
                                                onClick={() => updateStatus(order.id, 'served')}
                                                className="col-span-2 px-4 py-2 bg-green-500 text-white hover:bg-green-600 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle size={16} />
                                                Mark as Served
                                            </button>
                                        )}

                                        {order.status === 'served' && (
                                            <button
                                                onClick={() => updateStatus(order.id, 'paid')}
                                                className="col-span-2 px-4 py-2 bg-neutral-700 text-white hover:bg-neutral-600 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                            >
                                                <DollarSign size={16} />
                                                Complete Payment
                                            </button>
                                        )}

                                        {['cancelled', 'paid'].includes(order.status) && (
                                            <div className="col-span-2 text-center text-xs text-neutral-500 py-2 italic">
                                                Order Completed
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

function DollarSign({ size, className }: { size?: number, className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
    )
}
