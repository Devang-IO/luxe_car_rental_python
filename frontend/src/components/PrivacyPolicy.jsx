import React from 'react';
import { motion } from 'framer-motion';
import { X, Shield } from 'lucide-react';

export function PrivacyPolicy({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-hidden shadow-2xl"
            >
                <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Shield className="text-black" size={28} />
                        <h2 className="text-2xl font-bold font-['Playfair_Display']">Privacy Policy</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 overflow-y-auto max-h-[70vh] prose prose-gray font-['Outfit']">
                    <p className="text-gray-500 text-sm mb-6">Last Updated: February 2026</p>

                    <h3 className="font-bold text-lg mt-6 mb-3">1. Information We Collect</h3>
                    <p>At Luxe Rental, we collect the following information when you use our services:</p>
                    <ul className="list-disc pl-6 space-y-2 text-gray-600">
                        <li>Personal identification (Name, Email, Phone Number)</li>
                        <li>Government-issued ID and Driving License</li>
                        <li>Billing address and payment information</li>
                        <li>Digital signature for rental agreements</li>
                    </ul>

                    <h3 className="font-bold text-lg mt-6 mb-3">2. How We Use Your Information</h3>
                    <ul className="list-disc pl-6 space-y-2 text-gray-600">
                        <li>To process and manage your vehicle bookings</li>
                        <li>To verify your identity and driving eligibility</li>
                        <li>To communicate booking confirmations and updates</li>
                        <li>To improve our services and customer experience</li>
                    </ul>

                    <h3 className="font-bold text-lg mt-6 mb-3">3. Data Security</h3>
                    <p className="text-gray-600">
                        We implement industry-standard security measures to protect your personal data.
                        All payment transactions are encrypted and processed through secure payment gateways.
                        Your documents are stored securely and are only accessible to authorized personnel.
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">4. Data Retention</h3>
                    <p className="text-gray-600">
                        We retain your personal information for as long as necessary to fulfill the purposes
                        outlined in this policy, unless a longer retention period is required by law.
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">5. Your Rights</h3>
                    <p className="text-gray-600">You have the right to:</p>
                    <ul className="list-disc pl-6 space-y-2 text-gray-600">
                        <li>Access your personal data</li>
                        <li>Request correction of inaccurate data</li>
                        <li>Request deletion of your data</li>
                        <li>Withdraw consent at any time</li>
                    </ul>

                    <h3 className="font-bold text-lg mt-6 mb-3">6. Contact Us</h3>
                    <p className="text-gray-600">
                        For any privacy-related concerns, please contact us at: <br />
                        <strong>Email:</strong> privacy@luxerental.com <br />
                        <strong>Phone:</strong> +91 98765 43210
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
