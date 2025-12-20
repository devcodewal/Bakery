import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { toast } from 'react-hot-toast';
import { HomeIcon, BuildingStorefrontIcon, ClipboardDocumentListIcon, UserIcon } from '@heroicons/react/24/outline';
import { HomeIcon as HomeIconSolid, BuildingStorefrontIcon as BuildingStorefrontIconSolid, ClipboardDocumentListIcon as ClipboardDocumentListIconSolid, UserIcon as UserIconSolid } from '@heroicons/react/24/solid';

export default function BottomNav() {
    const { url, props } = usePage();
    const { cart_count, auth = { user: null } } = props;

    const isActive = (path) => url === path || url.startsWith(path + '/');

    const navItems = [
        {
            name: 'Beranda',
            href: '/',
            icon: HomeIcon,
            activeIcon: HomeIconSolid,
            active: url === '/',
        },
        {
            name: 'Menu',
            href: '/produk',
            icon: BuildingStorefrontIcon,
            activeIcon: BuildingStorefrontIconSolid,
            active: url.startsWith('/produk'),
        },
        {
            name: 'Pesanan',
            href: auth.user ? '/pesanan' : '/masuk',
            icon: ClipboardDocumentListIcon,
            activeIcon: ClipboardDocumentListIconSolid,
            active: url.startsWith('/pesanan'),
        },
        {
            name: 'Akun',
            href: auth.user ? '/profil' : '/masuk',
            icon: UserIcon,
            activeIcon: UserIconSolid,
            active: url.startsWith('/profil') || url.startsWith('/masuk'),
        },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 pb-5 md:pb-0 block md:hidden shadow-[0_-5px_15px_rgba(0,0,0,0.05)]">
            <div className="flex justify-around items-center h-16">
                {navItems.map((item) => {
                    const Icon = item.active ? item.activeIcon : item.icon;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            onClick={(e) => {
                                if (item.href === '/masuk' && url.startsWith('/masuk')) {
                                    e.preventDefault();
                                    toast.error('Silakan masuk terlebih dahulu.');
                                }
                            }}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${item.active ? 'text-primary' : 'text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            <div className="relative">
                                <Icon className="w-6 h-6" />
                                {item.badge > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center border border-white">
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium">{item.name}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
