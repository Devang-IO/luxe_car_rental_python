import React from 'react';
import { motion } from 'framer-motion';

export function CTASection({ onExploreClick }) {
    return (
        <div className="py-40 px-6 border-t border-gray-100 bg-white flex items-center justify-center min-h-[50vh]">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-center max-w-3xl mx-auto"
            >
                <h3 className="text-4xl md:text-5xl font-['Playfair_Display'] font-bold mb-6 text-black">
                    Ready to Experience the Difference?
                </h3>
                <p className="text-gray-500 text-lg mb-10 font-['Outfit']">
                    Join thousands of satisfied customers who have made Luxe Rental their first choice.
                </p>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onExploreClick}
                    className="bg-black text-white px-10 py-5 rounded-full font-bold text-lg font-['Outfit'] hover:bg-gray-800 transition-colors shadow-lg"
                >
                    Explore Our Fleet
                </motion.button>
            </motion.div>
        </div>
    );
}
