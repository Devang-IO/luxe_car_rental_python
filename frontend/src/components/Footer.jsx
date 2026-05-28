import React from 'react';
import { Instagram, Twitter, Linkedin, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

export function Footer({ onPrivacy, onTerms }) {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-neutral-950 text-white">
            {/* Main Footer Content */}
            <div className="max-w-7xl mx-auto px-6 py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Brand Column */}
                    <div className="lg:col-span-5">
                        <div className="flex items-center gap-3 mb-8">
                            <img
                                src="/logo-w.png"
                                alt="Luxe Rental"
                                className="h-12 w-auto"
                            />
                            <span className="text-2xl font-bold tracking-tight font-['Outfit']">LUXE RENTAL</span>
                        </div>
                        <p className="text-neutral-400 text-lg leading-relaxed max-w-md font-['Outfit'] mb-8">
                            Redefining the car rental experience with a curated fleet of premium vehicles and unmatched service quality.
                        </p>
                        <p className="text-neutral-600 text-sm font-['Outfit'] italic">
                            "Drive the extraordinary."
                        </p>
                    </div>

                    {/* Navigation Columns */}
                    <div className="lg:col-span-7">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                            {/* Company */}
                            <div>
                                <h4 className="text-xs tracking-[0.2em] uppercase text-neutral-500 mb-6 font-['Outfit']">Company</h4>
                                <ul className="space-y-4">
                                    {['About Us', 'Our Fleet', 'Locations', 'Careers'].map((item) => (
                                        <li key={item}>
                                            <a
                                                href="#"
                                                className="text-neutral-300 hover:text-white transition-colors font-['Outfit'] text-sm flex items-center gap-1 group"
                                            >
                                                {item}
                                                <ArrowUpRight size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Services */}
                            <div>
                                <h4 className="text-xs tracking-[0.2em] uppercase text-neutral-500 mb-6 font-['Outfit']">Services</h4>
                                <ul className="space-y-4">
                                    {['Self Drive', 'Chauffeur', 'Airport Transfer', 'Wedding Cars'].map((item) => (
                                        <li key={item}>
                                            <a
                                                href="#"
                                                className="text-neutral-300 hover:text-white transition-colors font-['Outfit'] text-sm flex items-center gap-1 group"
                                            >
                                                {item}
                                                <ArrowUpRight size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Support */}
                            <div>
                                <h4 className="text-xs tracking-[0.2em] uppercase text-neutral-500 mb-6 font-['Outfit']">Support</h4>
                                <ul className="space-y-4">
                                    {['Help Center', 'Contact Us', 'FAQs', 'Terms of Service'].map((item) => (
                                        <li key={item}>
                                            <a
                                                href="#"
                                                className="text-neutral-300 hover:text-white transition-colors font-['Outfit'] text-sm flex items-center gap-1 group"
                                            >
                                                {item}
                                                <ArrowUpRight size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-neutral-800">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <p className="text-neutral-500 text-sm font-['Outfit']">
                            © {currentYear} Luxe Rental Inc. All rights reserved.
                        </p>

                        {/* Social Links */}
                        <div className="flex items-center gap-6">
                            <motion.a
                                href="#"
                                whileHover={{ y: -3 }}
                                className="text-neutral-500 hover:text-white transition-colors"
                            >
                                <Twitter size={20} />
                            </motion.a>
                            <motion.a
                                href="#"
                                whileHover={{ y: -3 }}
                                className="text-neutral-500 hover:text-white transition-colors"
                            >
                                <Instagram size={20} />
                            </motion.a>
                            <motion.a
                                href="#"
                                whileHover={{ y: -3 }}
                                className="text-neutral-500 hover:text-white transition-colors"
                            >
                                <Linkedin size={20} />
                            </motion.a>
                        </div>

                        {/* Legal Links */}
                        <div className="flex items-center gap-8 text-neutral-500 text-sm font-['Outfit']">
                            <button onClick={onPrivacy} className="hover:text-white transition-colors">Privacy Policy</button>
                            <button onClick={onTerms} className="hover:text-white transition-colors">Terms</button>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
