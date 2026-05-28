import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Info } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function BookingModal({ car, isOpen, onClose }) {
    const [days, setDays] = useState(3);
    const [insuranceType, setInsuranceType] = useState('basic');
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(false);
    const [settings, setSettings] = useState(null);
    const [showTooltip, setShowTooltip] = useState(null);

    useEffect(() => {
        if (isOpen) {
            setQuote(null);
            fetchSettings();
        }
    }, [isOpen, car]);

    const fetchSettings = async () => {
        const { data } = await supabase.from('system_settings').select('*').single();
        if (data) setSettings(data);
    };

    const calculatePrice = async () => {
        if (!settings) return;

        setLoading(true);
        try {
            let insuranceCost = settings.insurance_basic;
            if (insuranceType === 'standard') insuranceCost = settings.insurance_standard;
            if (insuranceType === 'premium') insuranceCost = settings.insurance_premium;

            const response = await fetch('http://localhost:8080/api/pricing/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    carId: car.id,
                    days: parseInt(days),
                    basePrice: car.base_price,
                    taxRate: settings.tax_rate,
                    insuranceCost: insuranceCost
                }),
            });

            if (!response.ok) throw new Error('Server error');
            const data = await response.json();
            setQuote(data);
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to calculate price. Ensure Java backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const confirmBooking = () => {
        if (quote) {
            alert(`Booking Confirmed! Ref: ${quote.bookingRef}`);
            onClose();
        }
    };

    const getInsuranceDescription = (type) => {
        if (type === 'basic') return "Collision Damage Waiver (CDW)";
        if (type === 'standard') return "CDW + Theft Protection";
        if (type === 'premium') return "Zero Deductible + Personal Accident";
        return "";
    };

    if (!isOpen || !car) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 50, opacity: 0 }}
                    className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative"
                >
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full z-10">
                        <X size={20} />
                    </button>

                    <div className="p-8">
                        <h2 className="text-2xl font-bold mb-2">Book {car.name}</h2>
                        <p className="text-gray-500 text-sm mb-6">Configure your rental options</p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Duration (Days)</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={days}
                                    onChange={(e) => { setDays(e.target.value); setQuote(null); }}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            {settings ? (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Insurance Plan</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['basic', 'standard', 'premium'].map((type) => (
                                            <div key={type} className="relative group">
                                                <button
                                                    onClick={() => { setInsuranceType(type); setQuote(null); }}
                                                    className={`w-full p-2 rounded-xl border-2 text-sm font-medium transition-all capitalize ${insuranceType === type
                                                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                            : 'border-gray-100 hover:border-gray-300 text-gray-600'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-center gap-1">
                                                        {type}
                                                        <Info
                                                            size={12}
                                                            className="text-gray-400 hover:text-blue-500 cursor-help"
                                                            onMouseEnter={() => setShowTooltip(type)}
                                                            onMouseLeave={() => setShowTooltip(null)}
                                                        />
                                                    </div>
                                                    <div className="text-xs mt-1 text-gray-500">
                                                        ₹{settings[`insurance_${type}`]}/day
                                                    </div>
                                                </button>

                                                {/* Tooltip */}
                                                {showTooltip === type && (
                                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-gray-800 text-white text-xs p-2 rounded-lg text-center z-20 shadow-lg pointer-events-none">
                                                        {getInsuranceDescription(type)}
                                                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-sm text-gray-500 italic">Loading system settings...</div>
                            )}

                            {!quote ? (
                                <button
                                    onClick={calculatePrice}
                                    disabled={loading || !settings}
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition-colors"
                                >
                                    {loading ? 'Calculating...' : 'Get Quote'}
                                </button>
                            ) : (
                                <div className="bg-gray-50 p-6 rounded-2xl space-y-3">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>₹{quote.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Tax ({settings?.tax_rate}%)</span>
                                        <span>₹{quote.tax}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Insurance ({insuranceType})</span>
                                        <span>₹{quote.insurance}</span>
                                    </div>
                                    <div className="h-px bg-gray-200 my-2"></div>
                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total</span>
                                        <span>₹{quote.total}</span>
                                    </div>

                                    <button
                                        onClick={confirmBooking}
                                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors mt-4"
                                    >
                                        Confirm & Pay
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
