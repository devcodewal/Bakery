import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    HomeIcon,
    ShoppingBagIcon,
    ArchiveBoxIcon,
    TagIcon,
    UserIcon,
    ArrowLeftOnRectangleIcon,
    Bars3Icon,
    XMarkIcon,
    Cog6ToothIcon,
    EnvelopeIcon,
    ClipboardDocumentListIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    FolderIcon,
    CreditCardIcon,
    ChartBarIcon,
    DocumentTextIcon,
    PhotoIcon,
    ReceiptPercentIcon
} from '@heroicons/react/24/outline';

export default function AdminLayout({ children, title }) {
    const { auth, flash } = usePage().props;
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showFlash, setShowFlash] = useState(false);

    // State for collapsible menus
    const [openMenus, setOpenMenus] = useState({
        katalog: route().current('admin.products.*') || route().current('admin.categories.*') || route().current('admin.stock-history.*'),
        konten: route().current('admin.pages.*') || route().current('admin.banners.*'),
        pemasaran: route().current('admin.promos.*') || route().current('admin.reports.*'),
    });

    const toggleMenu = (menuKey) => {
        setOpenMenus(prev => ({
            ...prev,
            [menuKey]: !prev[menuKey]
        }));
    };

    const navigation = [
        { name: 'Dashboard', route: 'admin.dashboard', icon: HomeIcon },
        { name: 'Pesanan', route: 'admin.orders.index', icon: ShoppingBagIcon },
        {
            name: 'Katalog',
            icon: FolderIcon,
            key: 'katalog',
            children: [
                { name: 'Produk', route: 'admin.products.index', icon: ArchiveBoxIcon },
                { name: 'Kategori', route: 'admin.categories.index', icon: TagIcon },
                { name: 'Riwayat Stok', route: 'admin.stock-history.index', icon: ClipboardDocumentListIcon },
            ]
        },
        { name: 'Pengguna', route: 'admin.users.index', icon: UserIcon },
        { name: 'Live Chat', route: 'admin.chat.index', icon: EnvelopeIcon },
        {
            name: 'Pemasaran',
            icon: ReceiptPercentIcon,
            key: 'pemasaran',
            children: [
                { name: 'Promo', route: 'admin.promos.index', icon: ReceiptPercentIcon },
                { name: 'Laporan', route: 'admin.reports.index', icon: ChartBarIcon },
            ]
        },
        {
            name: 'Konten',
            icon: DocumentTextIcon,
            key: 'konten',
            children: [
                { name: 'Halaman', route: 'admin.pages.index', icon: DocumentTextIcon },
                { name: 'Banner', route: 'admin.banners.index', icon: PhotoIcon },
            ]
        },
        { name: 'Pengaturan', route: 'admin.settings.index', icon: Cog6ToothIcon },
    ];

    // Auto-dismiss flash messages after 3 seconds
    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    return (
        <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                ></div>
            )}

            {/* Flash Message Toast - Auto dismiss after 3 seconds */}
            {showFlash && flash?.success && (
                <div className="fixed top-4 right-4 z-[60] bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-fade-in-down">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <div>
                        <h4 className="font-bold">Sukses</h4>
                        <p className="text-sm opacity-90">{flash.success}</p>
                    </div>
                    <button onClick={() => setShowFlash(false)} className="ml-2 hover:bg-white/20 rounded p-1">
                        <XMarkIcon className="w-4 h-4" />
                    </button>
                </div>
            )}
            {showFlash && flash?.error && (
                <div className="fixed top-4 right-4 z-[60] bg-red-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-fade-in-down">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                        <h4 className="font-bold">Error</h4>
                        <p className="text-sm opacity-90">{flash.error}</p>
                    </div>
                    <button onClick={() => setShowFlash(false)} className="ml-2 hover:bg-white/20 rounded p-1">
                        <XMarkIcon className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 z-50 h-full w-72 bg-slate-900 text-white transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex-shrink-0 flex h-20 items-center justify-between px-5 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        {/* Logo Image */}
                        <div className="h-14 w-14 flex-shrink-0">
                            <img src="/images/logo.png" alt="Logo" className="h-full w-full object-contain" />
                        </div>
                        {/* Brand Text */}
                        <div className="flex flex-col">
                            <span className="text-base font-bold tracking-tight text-white leading-tight">{(usePage().props.appName || 'Nusantara Bread Atelier').split(' ')[0]}</span>
                            <span className="text-sm font-semibold text-amber-400 leading-tight">{(usePage().props.appName || 'Nusantara Bread Atelier').split(' ').slice(1).join(' ')}</span>
                        </div>
                    </div>
                    <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                    {navigation.map((item) => {
                        if (item.children) {
                            const isOpen = openMenus[item.key];
                            const isActiveGroup = item.children.some(child => route().current(child.route + '*'));

                            return (
                                <div key={item.name} className="space-y-0.5">
                                    <button
                                        onClick={() => toggleMenu(item.key)}
                                        className={`w-full group flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${isActiveGroup || isOpen
                                            ? 'text-white'
                                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon className={`h-5 w-5 ${isActiveGroup ? 'text-amber-500' : (isOpen ? 'text-white' : 'text-slate-400 group-hover:text-white')}`} />
                                            <span className={isActiveGroup ? 'text-amber-500' : ''}>{item.name}</span>
                                        </div>
                                        {isOpen ? (
                                            <ChevronUpIcon className={`h-4 w-4 ${isActiveGroup ? 'text-amber-500' : 'text-slate-500'}`} />
                                        ) : (
                                            <ChevronDownIcon className={`h-4 w-4 ${isActiveGroup ? 'text-amber-500' : 'text-slate-500'}`} />
                                        )}
                                    </button>

                                    {isOpen && (
                                        <div className="pl-9 pr-2 space-y-0.5 animate-fade-in-down relative">
                                            {/* Vertical line for hierarchy */}
                                            <div className="absolute left-[19px] top-0 bottom-0 w-px bg-slate-800"></div>

                                            {item.children.map((child) => {
                                                const isChildActive = route().current(child.route + '*');
                                                return (
                                                    <Link
                                                        key={child.name}
                                                        href={route(child.route)}
                                                        className={`group flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 relative z-10 ${isChildActive
                                                            ? 'text-amber-500 bg-slate-800/50'
                                                            : 'text-slate-400 hover:text-white hover:bg-slate-800/30'
                                                            }`}
                                                    >
                                                        <child.icon className={`h-5 w-5 transition-colors ${isChildActive ? 'text-amber-500' : 'text-slate-500 group-hover:text-white'}`} />
                                                        {child.name}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        const isActive = route().current(item.route + '*');
                        return (
                            <Link
                                key={item.name}
                                href={route(item.route)}
                                className={`group flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${isActive
                                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                    }`}
                            >
                                <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex-shrink-0 p-4 border-t border-slate-800 bg-slate-900 z-10">
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-slate-400 rounded-xl hover:bg-red-500/10 hover:text-red-500 transition-colors"
                    >
                        <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                        Sign Out
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:pl-72 flex flex-col min-h-screen">
                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between bg-white/80 px-6 backdrop-blur-md border-b border-gray-200/50">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg lg:hidden"
                        >
                            <Bars3Icon className="h-6 w-6" />
                        </button>
                        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">{title}</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-gray-900">{auth.user.name}</p>
                                <p className="text-xs text-gray-500 capitalize">{auth.user.role}</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold border-2 border-white shadow-sm">
                                {auth.user.name.charAt(0)}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 lg:p-8">
                    <div className="mx-auto max-w-7xl animate-fade-in-up">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
