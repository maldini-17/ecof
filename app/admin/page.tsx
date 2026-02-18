import React from 'react';
import { Coffee, MessageSquare, Users } from 'lucide-react';

export default function AdminDashboard() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight mb-2">Dashboard Overview</h2>
                <p className="text-neutral-400">Welcome back, Admin. Here is what's happening at E' Coffee.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Stat Card 1 */}
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-[#d4a373]/20 text-[#d4a373]">
                            <Coffee size={24} />
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-1">12</h3>
                    <p className="text-sm text-neutral-400">Total Coffee Beans</p>
                </div>

                {/* Stat Card 2 */}
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400">
                            <MessageSquare size={24} />
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-1">48</h3>
                    <p className="text-sm text-neutral-400">Customer Reviews</p>
                </div>

                {/* Stat Card 3 */}
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400">
                            <Users size={24} />
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-1">1,204</h3>
                    <p className="text-sm text-neutral-400">Total Visits</p>
                </div>
            </div>
        </div>
    );
}
