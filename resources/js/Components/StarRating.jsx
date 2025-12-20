import React from 'react';
import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarOutline } from '@heroicons/react/24/outline';

/**
 * StarRating Component
 * @param {number} rating - Current rating value (1-5)
 * @param {function} onRate - Callback when star is clicked (for interactive mode)
 * @param {string} size - 'sm', 'md', 'lg'
 * @param {boolean} readonly - If true, stars are not clickable
 */
export default function StarRating({ rating = 0, onRate = null, size = 'md', readonly = true }) {
    const sizes = {
        sm: 'w-3.5 h-3.5',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    const iconClass = sizes[size] || sizes.md;

    const handleClick = (star) => {
        if (!readonly && onRate) {
            onRate(star);
        }
    };

    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    onClick={() => handleClick(star)}
                    disabled={readonly}
                    className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
                >
                    {star <= rating ? (
                        <StarIcon className={`${iconClass} text-amber-400`} />
                    ) : (
                        <StarOutline className={`${iconClass} text-gray-300`} />
                    )}
                </button>
            ))}
        </div>
    );
}
