import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, User, Phone, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function LoginModal({ isOpen, onClose, onLogin }) {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isSignUp) {
                // Sign Up Logic
                const { data, error } = await supabase
                    .from('users')
                    .insert([{
                        email,
                        password,
                        name,
                        phone,
                        role: 'user' // Default role
                    }])
                    .select()
                    .single();

                if (error) throw error;

                alert('Account created! You can now log in.');
                setIsSignUp(false); // Switch to login view
            } else {
                // Login Logic
                const { data, error } = await supabase
                    .from('users')
                    .select('*')
                    .eq('email', email)
                    .eq('password', password)
                    .single();

                if (error || !data) {
                    throw new Error('Invalid email or password');
                }

                onLogin(data);
                onClose();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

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
                                {isSignUp ? 'Join the Club' : 'Welcome Back'}
                            </h2>
                            <p className="text-gray-500 font-['Outfit']">
                                {isSignUp ? 'Create your Luxe Rental account' : 'Sign in to continue your journey'}
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {isSignUp && (
                                <>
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
                                </>
                            )}
                            <div className="relative group">
                                <Mail className="absolute left-4 top-4 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-black placeholder-gray-400 focus:border-gray-400 focus:ring-0 outline-none transition-all font-['Outfit']"
                                    required
                                />
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-4 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-black placeholder-gray-400 focus:border-gray-400 focus:ring-0 outline-none transition-all font-['Outfit']"
                                    required
                                />
                            </div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-500 text-sm bg-red-50 border border-red-100 p-4 rounded-xl font-['Outfit']"
                                >
                                    {error}
                                </motion.div>
                            )}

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
                                        Processing...
                                    </span>
                                ) : (
                                    <>
                                        {isSignUp ? 'Create Account' : 'Sign In'}
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </motion.button>
                        </form>

                        {/* Toggle Sign Up / Sign In */}
                        <div className="mt-8 text-center text-sm text-gray-500 font-['Outfit']">
                            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="text-black font-semibold hover:underline underline-offset-4"
                            >
                                {isSignUp ? 'Sign In' : 'Create Account'}
                            </button>
                        </div>

                        {/* Bottom Text */}
                        <p className="mt-8 text-center text-xs text-gray-400 font-['Outfit']">
                            By continuing, you agree to our Terms of Service and Privacy Policy.
                        </p>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
