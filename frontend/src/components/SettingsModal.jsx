import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Settings } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function SettingsModal({ isOpen, onClose }) {
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [settingsId, setSettingsId] = useState(null);
    const [formData, setFormData] = useState({
        tax_rate: 18,
        insurance_basic: 150,
        insurance_standard: 300,
        insurance_premium: 500,
        doorstep_fee: 500,
        per_km_rate: 15
    });

    useEffect(() => {
        if (isOpen) fetchSettings();
    }, [isOpen]);

    const fetchSettings = async () => {
        setFetching(true);
        const { data, error } = await supabase
            .from('system_settings')
            .select('*')
            .single();

        if (data) {
            setSettingsId(data.id);
            setFormData({
                tax_rate: data.tax_rate,
                insurance_basic: data.insurance_basic,
                insurance_standard: data.insurance_standard,
                insurance_premium: data.insurance_premium
            });
        }
        setFetching(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from('system_settings')
                .update(formData)
                .eq('id', settingsId);

            if (error) throw error;
            alert('Settings updated successfully!');
            onClose();
        } catch (err) {
            alert('Error updating settings: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative"
                >
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full">
                        <X size={20} />
                    </button>

                    <div className="p-8">
                        <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
                            <Settings className="text-gray-800" size={32} />
                            System Configuration
                        </h2>

                        {fetching ? (
                            <div className="text-center py-8">Loading settings...</div>
                        ) : (
                            <form onSubmit={handleSave} className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 border-b pb-2">Tax Settings</h3>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                                        <input
                                            type="number"
                                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                            value={formData.tax_rate}
                                            onChange={e => setFormData({ ...formData, tax_rate: e.target.value })}
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-3 border-b pb-2">Insurance Packages (₹)</h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Basic</label>
                                            <input
                                                type="number"
                                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                                                value={formData.insurance_basic}
                                                onChange={e => setFormData({ ...formData, insurance_basic: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Standard</label>
                                            <input
                                                type="number"
                                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                                                value={formData.insurance_standard}
                                                onChange={e => setFormData({ ...formData, insurance_standard: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Premium</label>
                                            <input
                                                type="number"
                                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                                                value={formData.insurance_premium}
                                                onChange={e => setFormData({ ...formData, insurance_premium: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-3 border-b pb-2">Delivery Pricing</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Doorstep Delivery Fee (₹)</label>
                                            <input
                                                type="number"
                                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                                                value={formData.doorstep_fee || 500}
                                                onChange={e => setFormData({ ...formData, doorstep_fee: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Per KM Rate (₹)</label>
                                            <input
                                                type="number"
                                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                                                value={formData.per_km_rate || 15}
                                                onChange={e => setFormData({ ...formData, per_km_rate: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-lg flex items-center justify-center gap-2"
                                >
                                    <Save size={20} />
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </form>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
