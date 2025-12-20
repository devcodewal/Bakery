import React from 'react';
import { Head, router } from '@inertiajs/react';

export default function MockInvoice({ external_id, amount }) {
    const handleSuccess = () => {
        router.post(`/bayar/pembayaran/${external_id}/mock-callback`, {
            status: 'PAID'
        });
    };

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <Head title="Xendit Invoice Simulation" />

            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <img className="mx-auto h-12 w-auto" src="https://upload.wikimedia.org/wikipedia/commons/9/9a/Xendit_logo.png" alt="Xendit" />
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Invoice Simulation
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Order ID: {external_id}
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Amount to Pay
                            </label>
                            <div className="mt-1 text-2xl font-bold text-gray-900">
                                Rp {amount ? new Intl.NumberFormat('id-ID').format(amount) : '0'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Payment Method
                            </label>
                            <select className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                                <option>BCA Virtual Account</option>
                                <option>Mandiri Bill</option>
                                <option>OVO</option>
                                <option>Dana</option>
                            </select>
                        </div>

                        <div>
                            <button
                                onClick={handleSuccess}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Simulate Success Payment
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
