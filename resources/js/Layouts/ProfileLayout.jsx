import React from 'react';
import Layout from '@/Layouts/Layout';
import { Link, usePage } from '@inertiajs/react';
import { User, MapPin, Lock, LogOut } from 'lucide-react';

export default function ProfileLayout({ children, user, title }) {
    const { url } = usePage();

    const menuItems = [
        { name: 'Profil Saya', url: '/profil', icon: <User className="w-4 h-4" /> },
        { name: 'Alamat', url: '/profil/alamat', icon: <MapPin className="w-4 h-4" /> },
        { name: 'Ubah Password', url: '/profil/keamanan', icon: <Lock className="w-4 h-4" /> },
    ];

    return (
        <Layout>
            <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 max-w-7xl">
                {/* Mobile User Header (Visible only on mobile) */}
                <div className="md:hidden bg-white p-4 rounded-lg shadow mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                            {user.avatar ? (
                                <img src={`/storage/${user.avatar}`} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-6 h-6 text-gray-400" />
                            )}
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 truncate">{user.name}</h3>
                            <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                    </div>
                    <Link
                        href="/keluar"
                        method="post"
                        as="button"
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-red-600 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                    </Link>
                </div>

                {/* Mobile Navigation (Segmented Control) */}
                <div className="md:hidden mb-6">
                    <div className="flex w-full gap-2 px-1">
                        {menuItems.map((item) => {
                            const isActive = item.url === '/profile'
                                ? url === '/profile'
                                : url.startsWith(item.url);
                            return (
                                <Link
                                    key={item.url}
                                    href={item.url}
                                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-[11px] sm:text-xs font-medium rounded-full border transition-all whitespace-nowrap ${isActive
                                        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-amber-600 hover:text-amber-600'
                                        }`}
                                >
                                    {React.cloneElement(item.icon, { className: 'w-3.5 h-3.5' })}
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-6">
                    {/* Desktop Sidebar (Hidden on Mobile) */}
                    <div className="hidden md:block w-1/4">
                        <div className="bg-white shadow rounded-lg p-6 mb-6">
                            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                                    {user.avatar ? (
                                        <img src={`/storage/${user.avatar}`} alt={user.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-6 h-6 text-gray-400" />
                                    )}
                                </div>
                                <div className="overflow-hidden">
                                    <h3 className="font-bold text-gray-800 truncate">{user.name}</h3>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-gray-900 mb-2 px-3 flex items-center gap-2">
                                    <User className="w-4 h-4 text-amber-600" /> Akun Saya
                                </h4>
                                {menuItems.map((item) => {
                                    const isActive = item.url === '/profile'
                                        ? url === '/profile'
                                        : url.startsWith(item.url);

                                    return (
                                        <Link
                                            key={item.url}
                                            href={item.url}
                                            className={`flex items-center gap-3 px-3 py-2 text-sm rounded transition-colors ${isActive
                                                ? 'text-amber-600 font-medium bg-amber-50'
                                                : 'text-gray-600 hover:text-amber-600 hover:bg-gray-50'
                                                }`}
                                        >
                                            <span className="ml-6">{item.name}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="w-full md:w-3/4">
                        <div className="bg-white shadow rounded-lg p-4 sm:p-6 min-h-[500px]">
                            {title && (
                                <div className="border-b border-gray-100 pb-4 mb-6">
                                    <h2 className="text-lg sm:text-xl font-medium text-gray-900">{title}</h2>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-1">Kelola informasi profil Anda untuk mengontrol, melindungi dan mengamankan akun</p>
                                </div>
                            )}
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
