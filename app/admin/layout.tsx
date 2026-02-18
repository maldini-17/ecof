"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Coffee, MessageSquare, LayoutDashboard, Bean, Flame, Package, Monitor, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/utils/supabase/client';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Auth Check removed: Allowing public access for now as requested
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const pathname = usePathname();

    useEffect(() => {
        // 1. Check current session immediately
        const checkSession = async () => {
            // Allow access to login page without check
            if (pathname === '/admin/login') {
                setIsLoading(false);
                return;
            }

            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push('/admin/login');
            } else {
                setIsLoading(false);
            }
        };

        checkSession();

        // 2. Listen for auth changes (Login, Logout, Auto-refresh)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (pathname === '/admin/login') {
                if (event === 'SIGNED_IN') {
                    router.push('/admin');
                }
                return;
            }

            if (event === 'SIGNED_OUT' || !session) {
                router.push('/admin/login');
            } else if (event === 'SIGNED_IN' || session) {
                setIsLoading(false);
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, [router, pathname]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/admin/login');
    };

    if (isLoading) {
        return <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white">Loading Admin...</div>;
    }



    const isActive = (path: string) => pathname === path;

    const linkClass = (path: string) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive(path)
        ? 'bg-[#d4a373] text-black font-bold'
        : 'hover:bg-white/10 text-neutral-400 hover:text-white'
        }`;

    return (
        <div className="flex min-h-screen bg-neutral-900 text-white font-sans">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/10 bg-black/50 backdrop-blur-xl flex flex-col fixed h-full z-50">
                <div className="p-6 border-b border-white/10 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#d4a373] flex items-center justify-center text-black font-bold">
                        E
                    </div>
                    <h1 className="text-xl font-bold tracking-wider">BACKOFFICE</h1>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link href="/admin" className={linkClass('/admin')}>
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </Link>
                    <Link href="/admin/beans" className={linkClass('/admin/beans')}>
                        <Coffee size={20} />
                        <span>Beans Menu</span>
                    </Link>
                    <Link href="/admin/brewing" className={linkClass('/admin/brewing')}>
                        <Flame size={20} />
                        <span>Roasting</span>
                    </Link>

                    <Link href="/admin/products" className={linkClass('/admin/products')}>
                        <Coffee size={20} />
                        <span>Menu Items</span>
                    </Link>
                    <Link href="/admin/kitchen" className={linkClass('/admin/kitchen')}>
                        <Monitor size={20} />
                        <span>Kitchen Monitor</span>
                    </Link>

                    <Link href="/admin/tables" className={linkClass('/admin/tables')}>
                        <Package size={20} />
                        <span>Tables & QR</span>
                    </Link>

                    <Link href="/admin/reviews" className={linkClass('/admin/reviews')}>
                        <MessageSquare size={20} />
                        <span>Reviews</span>
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/10">
                    <Link href="/admin/login" className="flex items-center gap-3 px-4 py-3 w-full rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all">
                        <LogOut size={20} />
                        <span>Login (Optional)</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8">
                {children}
            </main>
        </div>
    );
}
