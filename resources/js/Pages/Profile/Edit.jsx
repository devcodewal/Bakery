import React, { useState, useEffect } from 'react';
import ProfileLayout from '@/Layouts/ProfileLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { Loader2, X, CheckCircle, AlertCircle, Mail, Phone, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Simple Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fade-in px-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md animate-scale-in">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default function Edit({ mustVerifyEmail, status }) {
    const user = usePage().props.auth.user;

    // Main Profile Form
    // Added 'phone' here to allow direct editing
    const { data, setData, post: postProfile, errors, processing } = useForm({
        name: user.name,
        phone: user.phone || '',
        email: user.email, // Read-only in UI, but part of user data
        gender: user.gender || '',
        birth_date: user.birth_date || '',
    });

    const submitInfo = (e) => {
        e.preventDefault();
        postProfile(route('profile.update'), {
            preserveScroll: true,
            onSuccess: () => toast.success('Profil berhasil diperbarui!'),
            onError: () => toast.error('Gagal memperbarui profil.'),
        });
    };

    // --- security Modal Logic (Email Only) ---
    const [changingType, setChangingType] = useState(null); // 'email' only usage now
    const [otpSent, setOtpSent] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const { data: contactData, setData: setContactData, post: postContact, errors: contactErrors, processing: processingContact, reset: resetContact } = useForm({
        type: 'email',
        value: '',
        otp: '',
    });

    const closeContactModal = () => {
        setChangingType(null);
        setOtpSent(false);
        setCountdown(0);
        resetContact();
    };

    const openContactModal = () => {
        setChangingType('email');
        setContactData('type', 'email');
        setContactData('value', '');
    };

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const sendOtp = () => {
        setSendingOtp(true);
        router.post(route('profile.otp'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setOtpSent(true);
                setCountdown(300);
                toast.success('Kode OTP terkirim ke email!');
                setSendingOtp(false);
            },
            onError: () => {
                toast.error('Gagal mengirim OTP.');
                setSendingOtp(false);
            }
        });
    };

    const submitContactChange = (e) => {
        e.preventDefault();
        postContact(route('profile.contact.update'), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Email berhasil diubah!`);
                closeContactModal();
            },
            onError: (errors) => {
                if (errors.otp) toast.error(errors.otp);
            }
        });
    };

    const maskEmail = (email) => {
        if (!email) return '-';
        const [name, domain] = email.split('@');
        if (!domain) return email;
        const maskedName = name.length > 2 ? name.substring(0, 1) + '***' + name.substring(name.length - 1) : name;
        return `${maskedName}@${domain}`;
    };

    return (
        <ProfileLayout user={user} title="Profil Saya">
            <Head title="Profil Saya" />

            <form onSubmit={submitInfo} className="space-y-8 max-w-2xl">

                <div className="space-y-6">
                    {/* Name */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
                        <input
                            id="name"
                            type="text"
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                        {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                    </div>

                    {/* Email (Protected) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <div className="mt-1 flex justify-between items-center w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 bg-gray-50">
                            <span className="text-sm text-gray-500">{maskEmail(user.email)}</span>
                            <button
                                type="button"
                                onClick={openContactModal}
                                className="px-3 py-1 border border-amber-600 rounded-lg text-amber-700 font-bold text-xs hover:bg-amber-50 transition-colors uppercase tracking-wider"
                            >
                                Ubah
                            </button>
                        </div>
                    </div>

                    {/* Phone (Accessible) */}
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Nomor Telepon</label>
                        <input
                            id="phone"
                            type="text"
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="Contoh: 08123456789"
                        />
                        {errors.phone && <div className="text-red-500 text-xs mt-1">{errors.phone}</div>}
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
                        <div className="flex gap-4">
                            {['Laki-laki', 'Perempuan', 'Lainnya'].map((gender) => (
                                <label key={gender} className="flex items-center">
                                    <input
                                        type="radio"
                                        name="gender"
                                        value={gender}
                                        checked={data.gender === gender}
                                        onChange={(e) => setData('gender', e.target.value)}
                                        className="focus:ring-amber-500 h-4 w-4 text-amber-600 border-gray-300"
                                    />
                                    <span className="ml-2 text-sm text-gray-700">{gender}</span>
                                </label>
                            ))}
                        </div>
                        {errors.gender && <div className="text-red-500 text-xs mt-1">{errors.gender}</div>}
                    </div>

                    {/* Birth Date */}
                    <div>
                        <label htmlFor="birth_date" className="block text-sm font-medium text-gray-700">Tanggal Lahir</label>
                        <input
                            id="birth_date"
                            type="date"
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
                            value={data.birth_date}
                            onChange={(e) => setData('birth_date', e.target.value)}
                        />
                        {errors.birth_date && <div className="text-red-500 text-xs mt-1">{errors.birth_date}</div>}
                    </div>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Profil'}
                    </button>
                </div>
            </form>

            {/* Email Change Modal */}
            <Modal
                isOpen={!!changingType}
                onClose={closeContactModal}
                title="Ubah Email"
            >
                {!otpSent ? (
                    <div className="space-y-4">
                        <div className="bg-amber-50 p-3 rounded-md border border-amber-100 flex gap-3 text-sm text-amber-800">
                            <Lock className="w-5 h-5 flex-shrink-0" />
                            <p>
                                Untuk keamanan, kami perlu memverifikasi identitas Anda.
                                Kode OTP akan dikirim ke email <strong>{maskEmail(user.email)}</strong>.
                            </p>
                        </div>
                        <button
                            onClick={sendOtp}
                            disabled={sendingOtp}
                            className="inline-flex w-auto justify-center py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-70"
                        >
                            {sendingOtp ? 'Mengirim...' : 'Kirim Kode OTP'}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={submitContactChange} className="space-y-4">
                        <div className="bg-green-50 p-2 rounded text-xs text-green-700 flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4" /> Kode terkirim ke email Anda.
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Kode OTP</label>
                            <div className="mt-1 flex gap-2">
                                <input
                                    type="text"
                                    className="block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
                                    value={contactData.otp}
                                    onChange={(e) => setContactData('otp', e.target.value)}
                                    placeholder="6 digit kode"
                                    maxLength={6}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={sendOtp}
                                    disabled={countdown > 0}
                                    className="whitespace-nowrap px-3 py-2 text-xs font-medium text-amber-600 border border-amber-200 rounded hover:bg-amber-50 disabled:opacity-50"
                                >
                                    {countdown > 0 ? `${formatTime(countdown)}` : 'Kirim Ulang'}
                                </button>
                            </div>
                            {contactErrors.otp && <div className="text-red-500 text-xs mt-1">{contactErrors.otp}</div>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Baru</label>
                            <input
                                type="email"
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
                                value={contactData.value}
                                onChange={(e) => setContactData('value', e.target.value)}
                                placeholder="contoh@email.com"
                                required
                            />
                            {contactErrors.value && <div className="text-red-500 text-xs mt-1">{contactErrors.value}</div>}
                        </div>

                        <div className="pt-2 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={closeContactModal}
                                className="py-2 px-4 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={processingContact}
                                className="py-2 px-6 border border-transparent rounded-md text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </ProfileLayout>
    );
}
