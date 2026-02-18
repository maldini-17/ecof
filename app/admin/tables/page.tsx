"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabase/client';
import { Plus, Trash2, X, Download, Users, Printer } from 'lucide-react';
import QRCode from "react-qr-code";

interface Table {
    id: number;
    label: string;
    capacity: number;
    status: 'available' | 'occupied' | 'reserved';
    created_at: string;
}

export default function TableManagement() {
    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);

    // Form State
    const [newTable, setNewTable] = useState({
        label: '',
        capacity: 4
    });

    const [selectedQR, setSelectedQR] = useState<Table | null>(null);

    // Initial Fetch & Auth Check
    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                window.location.href = '/admin/login';
            } else {
                fetchTables();
            }
        };
        checkSession();
    }, []);

    const fetchTables = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('restaurant_tables')
            .select('*')
            .order('label', { ascending: true });

        if (data) setTables(data);
        if (error) console.error('Error fetching tables:', error);
        setLoading(false);
    };

    const handleAddTable = async (e: React.FormEvent) => {
        e.preventDefault();

        const { error } = await supabase
            .from('restaurant_tables')
            .insert([{
                label: newTable.label,
                capacity: newTable.capacity,
                status: 'available'
            }]);

        if (error) {
            alert('Error adding table: ' + error.message);
        } else {
            setIsAdding(false);
            setNewTable({ label: '', capacity: 4 });
            fetchTables();
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this table?')) return;

        const { error } = await supabase
            .from('restaurant_tables')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Error deleting table: ' + error.message);
        } else {
            fetchTables();
        }
    };

    const downloadQR = (table: Table) => {
        const svg = document.getElementById(`qr-code-${table.id}`);
        if (!svg) {
            alert("Error: QR Code element not found");
            return;
        }

        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx?.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL("image/png");

            const downloadLink = document.createElement("a");
            downloadLink.download = `QR-${table.label}.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
        };

        img.src = "data:image/svg+xml;base64," + btoa(svgData);
    };

    const printLabel = (table: Table) => {
        const printWindow = window.open('', '', 'width=600,height=600');
        if (!printWindow) return;

        const svg = document.getElementById(`qr-code-${table.id}`);
        const svgData = svg ? new XMLSerializer().serializeToString(svg) : '';

        printWindow.document.write(`
            <html>
                <head>
                    <title>Table ${table.label}</title>
                    <style>
                        body {
                            font-family: 'Inter', sans-serif;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            height: 100vh;
                            margin: 0;
                            background: #fff;
                        }
                        .card {
                            border: 2px solid #000;
                            border-radius: 20px;
                            padding: 40px;
                            text-align: center;
                            width: 300px;
                        }
                        .title {
                            font-size: 24px;
                            font-weight: bold;
                            text-transform: uppercase;
                            margin-bottom: 10px;
                        }
                        .subtitle {
                            font-size: 14px;
                            color: #666;
                            margin-bottom: 30px;
                        }
                        .qr-container {
                            margin: 0 auto;
                            width: 200px;
                            height: 200px;
                        }
                        .footer {
                            margin-top: 30px;
                            font-size: 12px;
                            color: #888;
                            font-weight: bold;
                        }
                        @media print {
                            body { -webkit-print-color-adjust: exact; }
                        }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <div class="title">Table ${table.label}</div>
                        <div class="subtitle">Scan to Order</div>
                        <div class="qr-container">
                            ${svgData}
                        </div>
                        <div class="footer">E' COFFEE</div>
                    </div>
                    <script>
                        window.onload = function() { window.print(); }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    const getOrderUrl = (label: string) => {
        if (typeof window === 'undefined') return '';
        return `${window.location.origin}/order?table=${label}`;
    };

    return (
        <div className="space-y-8 text-white">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Table Management</h1>
                    <p className="text-neutral-400">Create tables and generate QR codes for ordering.</p>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 bg-[#d4a373] text-black px-4 py-2 rounded-lg font-bold hover:bg-[#c59060] transition-colors"
                >
                    {isAdding ? 'Cancel' : <><Plus size={20} /> Add New Table</>}
                </button>
            </div>

            {/* ADD FORM */}
            {isAdding && (
                <div className="bg-white/5 p-6 rounded-xl border border-white/10 max-w-md animate-in slide-in-from-top-4">
                    <h3 className="text-xl font-bold mb-4">Add New Table</h3>
                    <form onSubmit={handleAddTable} className="space-y-4">
                        <div>
                            <label className="block text-xs uppercase text-neutral-400 mb-1">Table Label</label>
                            <input
                                className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-[#d4a373] outline-none"
                                placeholder="e.g. T-01, VIP-01"
                                value={newTable.label}
                                onChange={e => setNewTable({ ...newTable, label: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs uppercase text-neutral-400 mb-1">Capacity (Seats)</label>
                            <input
                                type="number"
                                className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-[#d4a373] outline-none"
                                value={newTable.capacity}
                                onChange={e => setNewTable({ ...newTable, capacity: parseInt(e.target.value) })}
                                min={1}
                                required
                            />
                        </div>
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded mt-2">
                            Create Table
                        </button>
                    </form>
                </div>
            )}

            {/* TABLE LIST */}
            {loading ? (
                <div className="text-center py-20 text-neutral-500">Loading tables...</div>
            ) : tables.length === 0 ? (
                <div className="text-center py-20 text-neutral-500 bg-white/5 rounded-xl border border-dashed border-white/10">
                    No tables found. Add one to get started.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {tables.map(table => (
                        <div key={table.id} className="bg-white/5 p-5 rounded-xl border border-white/10 hover:border-[#d4a373]/50 transition-colors group relative">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-2xl font-bold text-[#d4a373]">{table.label}</h3>
                                    <p className="text-sm text-neutral-400">{table.capacity} Seats</p>
                                </div>
                                <div className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${table.status === 'available' ? 'bg-green-500/20 text-green-400' :
                                    table.status === 'occupied' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                                    }`}>
                                    {table.status}
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedQR(table)}
                                className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg mb-2 text-sm flex items-center justify-center gap-2 transition-colors"
                            >
                                <div className="p-1 bg-white rounded-sm">
                                    <QRCode
                                        value={getOrderUrl(table.label)}
                                        size={24}
                                        viewBox={`0 0 256 256`}
                                    />
                                </div>
                                View QR Code
                            </button>

                            <button
                                onClick={() => window.open(getOrderUrl(table.label), '_blank')}
                                className="w-full bg-[#d4a373]/10 hover:bg-[#d4a373] text-[#d4a373] hover:text-black py-2 rounded-lg mb-2 text-sm flex items-center justify-center gap-2 transition-colors font-bold"
                            >
                                <Users size={16} />
                                Open Customer View
                            </button>

                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => handleDelete(table.id)}
                                    className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-full transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* QR MODAL */}
            {selectedQR && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setSelectedQR(null)}>
                    <div className="bg-white text-black p-8 rounded-2xl max-w-sm w-full text-center relative" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setSelectedQR(null)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-black"
                        >
                            <X size={24} />
                        </button>

                        <h3 className="text-2xl font-bold mb-1">Table {selectedQR.label}</h3>
                        <p className="text-neutral-500 mb-6">Scan to order</p>

                        <div className="bg-white p-4 rounded-xl border-2 border-dashed border-neutral-200 inline-block mb-6">
                            <QRCode
                                id={`qr-code-${selectedQR.id}`}
                                value={getOrderUrl(selectedQR.label)}
                                size={200}
                                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                viewBox={`0 0 256 256`}
                            />
                        </div>

                        <div className="text-sm text-neutral-500 break-all mb-6 px-4 bg-neutral-100 py-2 rounded">
                            {getOrderUrl(selectedQR.label)}
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => downloadQR(selectedQR)}
                                className="flex-1 bg-black text-white font-bold py-3 rounded-xl hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                            >
                                <Download size={20} /> PNG
                            </button>
                            <button
                                onClick={() => printLabel(selectedQR)}
                                className="flex-1 bg-white border border-neutral-200 text-black font-bold py-3 rounded-xl hover:bg-neutral-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <Printer size={20} /> Print
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
