import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Phone, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function ProfileModal({ isOpen, onClose, user, onUpdateUser }) {
    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [loading, setLoading] = useState(false);

    // Update form when user data changes/modal opens
    React.useEffect(() => {
        if (user) {
            setName(user.name || '');
            setPhone(user.phone || '');
        }
    }, [user, isOpen]);

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from('users')
                .update({ name, phone })
                .eq('id', user.id);

            if (error) throw error;

            onUpdateUser({ ...user, name, phone });
            alert('Profile updated successfully!');
            onClose();
        } catch (err) {
            alert('Error updating profile: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !user) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    transition={{ type: "spring", duration: 0.5 }}
                    className="bg-white border border-gray-100 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative"
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <div className="p-10">
                        {/* Logo */}
                        <div className="flex justify-center mb-8">
                            <img
                                src="/logo-b.png"
                                alt="Luxe Rental"
                                className="h-12 w-auto"
                            />
                        </div>

                        {/* Header */}
                        <div className="text-center mb-10">
                            <h2 className="text-3xl font-bold text-black font-['Playfair_Display'] mb-3">
                                My Profile
                            </h2>
                            <p className="text-gray-500 font-['Outfit']">
                                Update your personal details
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSave} className="space-y-5">
                            {/* Email - Disabled */}
                            <div className="relative group">
                                <div className="absolute left-4 top-4 text-gray-400" >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                                </div>
                                <input
                                    type="email"
                                    value={user.email}
                                    disabled
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 cursor-not-allowed font-['Outfit']"
                                />
                            </div>

                            <div className="relative group">
                                <User className="absolute left-4 top-4 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-black placeholder-gray-400 focus:border-gray-400 focus:ring-0 outline-none transition-all font-['Outfit']"
                                    required
                                />
                            </div>

                            <div className="relative group">
                                <Phone className="absolute left-4 top-4 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
                                <input
                                    type="tel"
                                    placeholder="Phone Number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-black placeholder-gray-400 focus:border-gray-400 focus:ring-0 outline-none transition-all font-['Outfit']"
                                    required
                                />
                            </div>

                            <motion.button
                                type="submit"
                                disabled={loading}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg font-['Outfit'] hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full"
                                        />
                                        Saving...
                                    </span>
                                ) : (
                                    <>
                                        Save Changes
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </motion.button>
                        </form>

                        {/* Bottom Text */}
                        <p className="mt-8 text-center text-xs text-gray-400 font-['Outfit']">
                            Your information is securely stored and protected.
                        </p>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
