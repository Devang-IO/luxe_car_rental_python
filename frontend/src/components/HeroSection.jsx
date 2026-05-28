import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ChevronRight } from 'lucide-react';

export function HeroSection() {
    const { scrollY } = useScroll();

    // Fade out headline as user scrolls (0-400px range)
    const headlineOpacity = useTransform(scrollY, [0, 400], [1, 0]);
    const headlineY = useTransform(scrollY, [0, 400], [0, -50]);

    const scrollToFeatures = () => {
        const featuresSection = document.getElementById('features');
        if (featuresSection) {
            featuresSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="relative h-screen w-full overflow-hidden flex items-center justify-center font-sans">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/hero.png"
                    alt="Luxury Car on Road"
                    className="w-full h-full object-cover scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/80" />
            </div>

            {/* Content */}
            <div className="relative z-10 w-full max-w-7xl mx-auto px-6 text-center transform -translate-y-8">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    style={{ opacity: headlineOpacity, y: headlineY }}
                >
                    <span className="inline-block text-white font-medium tracking-[0.2em] text-sm md:text-base mb-4 uppercase font-['Outfit'] opacity-80">
                        Premium Car Rental Service
                    </span>
                    <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold text-white mb-6 tracking-tight drop-shadow-2xl leading-tight">
                        <span className="block font-['Playfair_Display'] italic">Drive the</span>
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 font-['Playfair_Display']">Extraordinary</span>
                    </h1>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="text-lg md:text-2xl text-gray-300 max-w-2xl mx-auto mb-10 font-light leading-relaxed font-['Outfit']"
                >
                    Experience the thrill of the world's most exclusive fleet.
                    <br className="hidden md:block" /> Transparent pricing. Instant verification. Zero hassle.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.5 }}
                    className="flex flex-col md:flex-row gap-4 justify-center items-center"
                >
                    <button
                        onClick={scrollToFeatures}
                        className="group bg-white/5 backdrop-blur-sm text-white px-8 py-4 rounded-full font-semibold text-lg border border-white/20 hover:bg-white/15 hover:border-white/40 transition-all transform hover:scale-105 flex items-center gap-3 font-['Outfit']"
                    >
                        More About Us <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
