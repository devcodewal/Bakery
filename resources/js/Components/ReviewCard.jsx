import React from 'react';
import StarRating from './StarRating';
import { CheckBadgeIcon } from '@heroicons/react/24/solid';

export default function ReviewCard({ review, onEdit, onDelete, isOwner = false }) {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="bg-white rounded-xl p-4 border border-gray-100">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold text-sm">
                        {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="font-semibold text-gray-900 text-sm">{review.user?.name || 'Pengguna'}</p>
                            {review.is_verified_purchase && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-600 text-xs font-medium rounded-full">
                                    <CheckBadgeIcon className="w-3 h-3" />
                                    Terverifikasi
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-500">{formatDate(review.created_at)}</p>
                    </div>
                </div>
                <StarRating rating={review.rating} size="sm" />
            </div>

            {/* Comment */}
            {review.comment && (
                <p className="text-sm text-gray-700 leading-relaxed">{review.comment}</p>
            )}

            {/* Actions for Owner */}
            {isOwner && (
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100">
                    <button
                        onClick={() => onEdit?.(review)}
                        className="text-xs font-medium text-gray-600 hover:text-gray-900"
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => onDelete?.(review)}
                        className="text-xs font-medium text-red-500 hover:text-red-700"
                    >
                        Hapus
                    </button>
                </div>
            )}
        </div>
    );
}
