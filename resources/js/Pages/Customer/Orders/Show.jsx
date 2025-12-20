import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function Show({ order }) {
    return (
        <Layout>
            <Head title={`Order #${order.order_number}`} />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-6">
                    <Link href="/pesanan" className="text-sm text-orange-600 hover:text-orange-800">&larr; Back to Orders</Link>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Order Details</h3>
                            <p className="mt-1 max-w-2xl text-sm text-gray-500">#{order.order_number}</p>
                        </div>
                        <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full 
                            ${order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                    'bg-yellow-100 text-yellow-800'}`}>
                            {order.status.toUpperCase()}
                        </span>
                    </div>
                    <div className="border-t border-gray-200">
                        <dl>
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Date Placed</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{new Date(order.created_at).toLocaleString()}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Shipping Address</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{order.shipping_address}</dd>
                            </div>
                            <div className="bg-gray-50 px-4 py-5 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500 mb-4">Items</dt>
                                <ul className="border border-gray-200 rounded-md divide-y divide-gray-200">
                                    {order.items.map((item) => (
                                        <li key={item.id} className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                                            <div className="w-0 flex-1 flex items-center">
                                                <span className="ml-2 flex-1 w-0 truncate">
                                                    {item.product.name} (x{item.quantity})
                                                </span>
                                            </div>
                                            <div className="ml-4 flex-shrink-0">
                                                ${item.price}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-base font-medium text-gray-900">Total Amount</dt>
                                <dd className="mt-1 text-base font-bold text-gray-900 sm:mt-0 sm:col-span-2">${order.total_price}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
