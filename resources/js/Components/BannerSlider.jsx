import React, { useState, useEffect, useCallback } from 'react';
import { Link } from '@inertiajs/react';
import { ShoppingBagIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';

export default function BannerSlider({ banners = [], autoSlideInterval = 5000 }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    const goToSlide = useCallback((index) => {
        setCurrentIndex(index);
    }, []);

    const goToPrevious = useCallback(() => {
        setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
    }, [banners.length]);

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, [banners.length]);

    useEffect(() => {
        if (!isAutoPlaying || banners.length <= 1) return;

        const interval = setInterval(() => {
            goToNext();
        }, autoSlideInterval);

        return () => clearInterval(interval);
    }, [isAutoPlaying, goToNext, autoSlideInterval, banners.length]);

    const handleMouseEnter = () => setIsAutoPlaying(false);
    const handleMouseLeave = () => setIsAutoPlaying(true);

    if (!banners || banners.length === 0) {
        return null;
    }

    const getImageUrl = (banner) => {
        return banner.image
            ? `/storage/${banner.image}`
            : "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=2832&auto=format&fit=crop";
    };

    const BannerSlide = ({ banner, isActive }) => (
        <div
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
        >
            <div className="absolute inset-0 overflow-hidden">
                <img
                    src={getImageUrl(banner)}
                    alt={banner.title}
                    className={`w-full h-full object-cover transition-transform duration-[8000ms] ease-out ${isActive ? 'scale-105' : 'scale-100'
                        }`}
                />
            </div>

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>

            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-14">
                <div className="max-w-3xl">
                    {banner.badge && (
                        <span className={`inline-block px-3 py-1 bg-white/20 backdrop-blur-md text-white border border-white/30 text-[10px] md:text-xs font-bold uppercase tracking-wider mb-4 rounded-full transition-all duration-500 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                            }`} style={{ transitionDelay: isActive ? '200ms' : '0ms' }}>
                            {banner.badge}
                        </span>
                    )}
                    <h2 className={`text-3xl md:text-6xl font-black text-white leading-none mb-4 md:mb-5 tracking-tight drop-shadow-lg transition-all duration-500 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`} style={{ transitionDelay: isActive ? '300ms' : '0ms' }}>
                        {banner.title} <br />
                        {banner.subtitle && (
                            <span className="text-amber-400">{banner.subtitle}</span>
                        )}
                    </h2>
                    <div className={`flex items-center gap-4 transition-all duration-500 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`} style={{ transitionDelay: isActive ? '400ms' : '0ms' }}>
                        {banner.button_text && (
                            <span className="inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 font-bold rounded-full hover:bg-gray-100 active:scale-95 transition-all shadow-lg text-sm md:text-base">
                                <span>{banner.button_text}</span>
                                <ShoppingBagIcon className="w-5 h-5" />
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    const currentBanner = banners[currentIndex];

    return (
        <section className="px-4 md:px-12 py-8">
            <div className="max-w-7xl mx-auto">
                <div
                    className="relative w-full h-[300px] md:h-[440px] rounded-[2.5rem] overflow-hidden shadow-2xl group cursor-pointer ring-1 ring-black/5"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    {currentBanner.link_url ? (
                        <Link
                            href={currentBanner.link_url}
                            className="block w-full h-full"
                        >
                            {banners.map((banner, index) => (
                                <BannerSlide
                                    key={index}
                                    banner={banner}
                                    isActive={index === currentIndex}
                                />
                            ))}
                        </Link>
                    ) : (
                        <>
                            {banners.map((banner, index) => (
                                <BannerSlide
                                    key={index}
                                    banner={banner}
                                    isActive={index === currentIndex}
                                />
                            ))}
                        </>
                    )}

                    {banners.length > 1 && (
                        <>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    goToPrevious();
                                }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/20 backdrop-blur-md hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100"
                                aria-label="Previous banner"
                            >
                                <ChevronLeftIcon className="w-5 h-5" />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    goToNext();
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/20 backdrop-blur-md hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-all opacity-0 group-hover:opacity-100"
                                aria-label="Next banner"
                            >
                                <ChevronRightIcon className="w-5 h-5" />
                            </button>
                        </>
                    )}

                    {banners.length > 1 && (
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                            {banners.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        goToSlide(index);
                                    }}
                                    className={`h-2 rounded-full transition-all duration-500 ${index === currentIndex
                                            ? 'bg-white w-8'
                                            : 'bg-white/50 hover:bg-white/70 w-2'
                                        }`}
                                    aria-label={`Go to banner ${index + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
