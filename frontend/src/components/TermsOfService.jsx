import React from 'react';
import { motion } from 'framer-motion';
import { X, FileText } from 'lucide-react';

export function TermsOfService({ isOpen, onClose }) {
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
                        <FileText className="text-black" size={28} />
                        <h2 className="text-2xl font-bold font-['Playfair_Display']">Terms of Service</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 overflow-y-auto max-h-[70vh] prose prose-gray font-['Outfit']">
                    <p className="text-gray-500 text-sm mb-6">Effective Date: February 2026</p>

                    <h3 className="font-bold text-lg mt-6 mb-3">1. Rental Agreement</h3>
                    <p className="text-gray-600">
                        By renting a vehicle from Luxe Rental, you agree to be bound by these terms and conditions.
                        The rental agreement is between you ("Renter") and Luxe Rental ("Company").
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">2. Eligibility Requirements</h3>
                    <ul className="list-disc pl-6 space-y-2 text-gray-600">
                        <li>Minimum age of 21 years (25 for luxury vehicles)</li>
                        <li>Valid driving license held for at least 2 years</li>
                        <li>Valid government-issued ID proof</li>
                        <li>Clean driving record with no major violations</li>
                    </ul>

                    <h3 className="font-bold text-lg mt-6 mb-3">3. Vehicle Usage</h3>
                    <p className="text-gray-600">The rented vehicle shall NOT be used for:</p>
                    <ul className="list-disc pl-6 space-y-2 text-gray-600">
                        <li>Racing, rallying, or any competitive driving</li>
                        <li>Transporting illegal substances or contraband</li>
                        <li>Towing or pushing other vehicles</li>
                        <li>Off-road driving (unless vehicle is designated for such use)</li>
                        <li>Commercial purposes without prior authorization</li>
                    </ul>

                    <h3 className="font-bold text-lg mt-6 mb-3">4. Insurance Coverage</h3>
                    <p className="text-gray-600">
                        <strong>Basic:</strong> Third-party liability coverage only.<br />
                        <strong>Standard:</strong> Includes theft protection and collision damage waiver.<br />
                        <strong>Premium:</strong> Comprehensive coverage with zero depreciation.
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">5. Fuel Policy</h3>
                    <p className="text-gray-600">
                        Vehicles are provided with a full tank of fuel and must be returned with the same level.
                        Failure to do so will result in refueling charges at premium rates.
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">6. Cancellation Policy</h3>
                    <ul className="list-disc pl-6 space-y-2 text-gray-600">
                        <li>Free cancellation up to 24 hours before pickup</li>
                        <li>50% refund for cancellations within 24 hours</li>
                        <li>No refund for no-shows</li>
                    </ul>

                    <h3 className="font-bold text-lg mt-6 mb-3">7. Liability</h3>
                    <p className="text-gray-600">
                        The Renter is fully responsible for all traffic violations, parking tickets,
                        toll charges, and any damages caused during the rental period that are not
                        covered by the selected insurance plan.
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">8. Return of Vehicle</h3>
                    <p className="text-gray-600">
                        The vehicle must be returned to the designated location at the agreed time.
                        Late returns will incur additional charges at the daily rate plus a 20% penalty.
                    </p>

                    <h3 className="font-bold text-lg mt-6 mb-3">9. Governing Law</h3>
                    <p className="text-gray-600">
                        These terms shall be governed by and construed in accordance with the laws of India.
                        Any disputes shall be subject to the exclusive jurisdiction of the courts in New Delhi.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
