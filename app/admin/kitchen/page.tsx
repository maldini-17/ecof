"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { ChefHat, Clock, CheckCircle, XCircle, AlertCircle, RefreshCw, History, X } from 'lucide-react';

interface OrderItem {
    id: number;
    quantity: number;
    notes: string | null;
    products: {
        name: string;
    };
}

interface Order {
    id: number;
    table_no: string;
    status: string;
    total_price: number;
    created_at: string;
    order_items: OrderItem[];
}

export default function KitchenPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [historyOrders, setHistoryOrders] = useState<Order[]>([]);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        const { data, error } = await supabase
            .from('orders')
            .select(`
                *,
                order_items (
                    id,
                    quantity,
                    notes,
                    products (
                        name
                    )
                )
            `)
            .neq('status', 'paid') // Show everything except paid (completed) history
            .neq('status', 'cancelled') // Optionally hide cancelled, or show them in a separate list
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching orders:', error);
        } else {
            console.log("Fetched orders:", data);
            setOrders(data || []);
        }
        setLoading(false);
    };

    const fetchHistory = async () => {
        const { data, error } = await supabase
            .from('orders')
            .select(`
                *,
                order_items (
                    id,
                    quantity,
                    notes,
                    products (
                        name
                    )
                )
            `)
            .eq('status', 'paid')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) {
            console.error('Error fetching history:', error);
        } else {
            setHistoryOrders(data || []);
        }
    };

    useEffect(() => {
        fetchOrders();

        // Realtime subscription
        const channel = supabase
            .channel('kitchen-orders')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'orders' },
                (payload) => {
                    console.log('Realtime update:', payload);
                    fetchOrders(); // Refresh all data to get relations (items/products) easily
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const updateStatus = async (orderId: number, newStatus: string) => {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);

        if (error) {
            alert('Error updating status');
            console.error(error);
        } else {
            // Optimistic update or wait for realtime
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50';
            case 'cooking': return 'bg-orange-500/20 text-orange-500 border-orange-500/50';
            case 'served': return 'bg-green-500/20 text-green-500 border-green-500/50';
            default: return 'bg-neutral-800 text-white border-white/10';
        }
    };

    const OrderCard = ({ order }: { order: Order }) => (
        <div className={`p-4 rounded-xl border ${getStatusColor(order.status)} mb-4 animate-in fade-in slide-in-from-bottom-2`}>
            <div className="flex justify-between items-start mb-3">
                <div>
                    <div className="text-xl font-bold">Table {order.table_no}</div>
                    <div className="text-xs opacity-70 flex items-center gap-1">
                        <Clock size={12} />
                        {new Date(order.created_at).toLocaleTimeString()}
                    </div>
                </div>
                <div className="px-2 py-1 rounded text-xs font-bold uppercase bg-black/20">
                    {order.status}
                </div>
            </div>

            <div className="space-y-2 mb-4 bg-black/20 p-3 rounded-lg">
                {order.order_items.map((item) => (
                    <div key={item.id} className="text-sm flex justify-between">
                        <span>
                            <span className="font-bold text-white mr-2">{item.quantity}x</span>
                            {item.products?.name || "Unknown Product"}
                        </span>
                        {item.notes && (
                            <div className="text-xs text-red-300 italic ml-4">- {item.notes}</div>
                        )}
                    </div>
                ))}
            </div>

            <div className="flex gap-2">
                {order.status === 'pending' && (
                    <button
                        onClick={() => updateStatus(order.id, 'cooking')}
                        className="flex-1 bg-orange-500 text-white py-2 rounded-lg font-bold text-sm hover:bg-orange-600 transition-colors flex items-center justify-center gap-1"
                    >
                        <ChefHat size={16} /> Start Cooking
                    </button>
                )}
                {order.status === 'cooking' && (
                    <button
                        onClick={() => updateStatus(order.id, 'served')}
                        className="flex-1 bg-green-500 text-white py-2 rounded-lg font-bold text-sm hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                    >
                        <CheckCircle size={16} /> Serve
                    </button>
                )}
                {order.status === 'served' && (
                    <button
                        onClick={() => updateStatus(order.id, 'paid')}
                        className="flex-1 bg-neutral-700 text-white py-2 rounded-lg font-bold text-sm hover:bg-neutral-600 transition-colors flex items-center justify-center gap-1"
                    >
                        <CheckCircle size={16} /> Complete (Paid)
                    </button>
                )}
                {order.status !== 'served' && order.status !== 'paid' && (
                    <button
                        onClick={() => {
                            if (confirm('Cancel this order?')) updateStatus(order.id, 'cancelled');
                        }}
                        className="px-3 bg-red-500/20 text-red-500 border border-red-500/50 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
                    >
                        <XCircle size={18} />
                    </button>
                )}
            </div>
        </div>
    );

    if (loading) return <div className="p-8 text-white">Loading kitchen monitor...</div>;

    return (
        <div className="p-8 bg-black min-h-screen text-white">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-[#d4a373] tracking-widest flex items-center gap-3">
                        <ChefHat size={32} /> KITCHEN MONITOR
                    </h1>
                    <p className="text-neutral-400">Live order tracking for kitchen staff</p>
                </div>
                <div className="bg-neutral-900 px-4 py-2 rounded-lg border border-white/10 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-mono text-green-500">SYSTEM ONLINE</span>
                </div>
                <button
                    onClick={() => {
                        setIsHistoryOpen(true);
                        fetchHistory();
                    }}
                    className="ml-4 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <History size={18} />
                    History
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Column 1: PENDING */}
                <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-4 flex flex-col h-[calc(100vh-150px)]">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                        <h2 className="text-lg font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-2">
                            <AlertCircle size={20} /> Pending
                        </h2>
                        <span className="bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded text-xs font-bold">
                            {orders.filter(o => o.status === 'pending').length}
                        </span>
                    </div>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                        {orders.filter(o => o.status === 'pending').map(order => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                        {orders.filter(o => o.status === 'pending').length === 0 && (
                            <div className="text-neutral-600 text-center py-10 italic">No pending orders</div>
                        )}
                    </div>
                </div>

                {/* Column 2: COOKING */}
                <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-4 flex flex-col h-[calc(100vh-150px)]">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                        <h2 className="text-lg font-bold text-orange-500 uppercase tracking-widest flex items-center gap-2">
                            <ChefHat size={20} /> Cooking
                        </h2>
                        <span className="bg-orange-500/20 text-orange-500 px-2 py-1 rounded text-xs font-bold">
                            {orders.filter(o => o.status === 'cooking').length}
                        </span>
                    </div>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                        {orders.filter(o => o.status === 'cooking').map(order => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                        {orders.filter(o => o.status === 'cooking').length === 0 && (
                            <div className="text-neutral-600 text-center py-10 italic">Kitchen is clear</div>
                        )}
                    </div>
                </div>

                {/* Column 3: READY / SERVED */}
                <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-4 flex flex-col h-[calc(100vh-150px)]">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                        <h2 className="text-lg font-bold text-green-500 uppercase tracking-widest flex items-center gap-2">
                            <CheckCircle size={20} /> Served
                        </h2>
                        <span className="bg-green-500/20 text-green-500 px-2 py-1 rounded text-xs font-bold">
                            {orders.filter(o => o.status === 'served').length}
                        </span>
                    </div>
                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                        {orders.filter(o => o.status === 'served').map(order => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                        {orders.filter(o => o.status === 'served').length === 0 && (
                            <div className="text-neutral-600 text-center py-10 italic">No served orders yet</div>
                        )}
                    </div>
                </div>
            </div>
            {/* History Modal */}
            {isHistoryOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-neutral-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col">
                        <div className="flex justify-between items-center p-6 border-b border-white/10">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                <History className="text-[#d4a373]" />
                                Order History
                            </h2>
                            <button
                                onClick={() => setIsHistoryOpen(false)}
                                className="p-2 hover:bg-white/10 rounded-full text-white transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-neutral-500 text-sm border-b border-white/10">
                                        <th className="pb-3 pl-2">Time</th>
                                        <th className="pb-3">Table</th>
                                        <th className="pb-3">Items</th>
                                        <th className="pb-3 text-right pr-2">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {historyOrders.map((order) => (
                                        <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="py-4 pl-2 text-neutral-400">
                                                {new Date(order.created_at).toLocaleString()}
                                            </td>
                                            <td className="py-4 font-bold text-[#d4a373]">
                                                {order.table_no}
                                            </td>
                                            <td className="py-4">
                                                <div className="flex flex-col gap-1">
                                                    {order.order_items.map((item, idx) => (
                                                        <span key={idx} className="text-white/90">
                                                            <span className="text-[#d4a373] font-bold mr-2">{item.quantity}x</span>
                                                            {item.products?.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="py-4 text-right pr-2 font-mono font-bold text-white">
                                                {order.total_price.toLocaleString()}฿
                                            </td>
                                        </tr>
                                    ))}
                                    {historyOrders.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center text-neutral-500">
                                                No history found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
