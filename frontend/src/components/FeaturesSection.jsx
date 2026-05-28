import React from 'react';
import { ShieldCheck, Zap, Key, MapPin, Clock, Award, Headphones, Car } from 'lucide-react';
import { motion } from 'framer-motion';

export function FeaturesSection({ onExploreClick }) {
    const features = [
        {
            icon: <MapPin strokeWidth={1.5} />,
            title: "Doorstep Delivery",
            desc: "We bring the car to your door. No more expensive cab rides to rental lots.",
            stat: "30 min",
            statLabel: "Average delivery time"
        },
        {
            icon: <ShieldCheck strokeWidth={1.5} />,
            title: "Verified Quality",
            desc: "Every car is inspected 40+ points before every single trip. Safety first.",
            stat: "40+",
            statLabel: "Point inspection"
        },
        {
            icon: <Key strokeWidth={1.5} />,
            title: "Instant Access",
            desc: "Digital contracts & keyless entry options available for select models.",
            stat: "100%",
            statLabel: "Paperless process"
        },
        {
            icon: <Zap strokeWidth={1.5} />,
            title: "Transparent Pricing",
            desc: "What you see is what you pay. No hidden insurance or mileage fees.",
            stat: "0",
            statLabel: "Hidden fees"
        }
    ];

    const additionalFeatures = [
        {
            icon: <Clock strokeWidth={1.5} />,
            title: "24/7 Availability",
            desc: "Pick up or drop off at any time. Our fleet is always ready for you."
        },
        {
            icon: <Award strokeWidth={1.5} />,
            title: "Premium Fleet",
            desc: "Only the finest vehicles from world-renowned manufacturers."
        },
        {
            icon: <Headphones strokeWidth={1.5} />,
            title: "Concierge Support",
            desc: "Dedicated support team available around the clock for your needs."
        },
        {
            icon: <Car strokeWidth={1.5} />,
            title: "Flexible Returns",
            desc: "Easy extensions and early returns with no penalties."
        }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 40 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.8, ease: "easeOut" }
        }
    };

    return (
        <div id="features" className="bg-white text-gray-900">
            {/* Section 1: Main Hero Statement */}
            <div className="min-h-screen flex items-center justify-center py-32">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="text-center max-w-4xl mx-auto px-6"
                >
                    <span className="text-gray-500 text-sm tracking-[0.3em] uppercase font-['Outfit'] mb-8 block">
                        Why Choose Us
                    </span>
                    <h2 className="text-5xl md:text-7xl font-['Playfair_Display'] font-bold mb-8 leading-tight">
                        The Luxe
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-400">
                            Difference
                        </span>
                    </h2>
                    <p className="text-gray-500 text-xl max-w-2xl mx-auto font-['Outfit'] leading-relaxed">
                        We've reimagined the car rental experience from the ground up.
                        Every detail is crafted for discerning travelers who expect nothing but the best.
                    </p>
                </motion.div>
            </div>

            {/* Section 2: Feature Cards with Stats - Line Divided Grid */}
            <div className="py-32 px-6 min-h-screen flex items-center">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-px bg-gray-200 shadow-2xl shadow-gray-200/50 rounded-2xl overflow-hidden"
                    >
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                variants={itemVariants}
                                className="bg-white p-12 group hover:bg-gray-50 transition-all duration-300"
                            >
                                <div className="flex items-start justify-between mb-8">
                                    <motion.div
                                        whileHover={{ scale: 1.1 }}
                                        className="w-12 h-12 text-gray-400 group-hover:text-black transition-colors duration-300"
                                    >
                                        {React.cloneElement(f.icon, { className: "w-full h-full" })}
                                    </motion.div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold font-['Outfit'] text-black">{f.stat}</div>
                                        <div className="text-gray-400 text-xs font-['Outfit'] uppercase tracking-wider">{f.statLabel}</div>
                                    </div>
                                </div>
                                <h3 className="text-xl font-semibold mb-3 font-['Outfit'] tracking-tight group-hover:text-black transition-colors text-gray-800">
                                    {f.title}
                                </h3>
                                <p className="text-gray-500 text-base leading-relaxed font-['Outfit'] group-hover:text-gray-600 transition-colors">
                                    {f.desc}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Section 3: Large Statement */}
            <div className="min-h-[70vh] flex items-center justify-center py-32 px-6 bg-gray-50">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                    className="text-center max-w-5xl mx-auto"
                >
                    <p className="text-3xl md:text-5xl font-['Playfair_Display'] text-gray-400 leading-relaxed">
                        "Every journey deserves to be
                        <span className="text-black font-semibold"> extraordinary</span>.
                        We make it happen, every single time."
                    </p>
                </motion.div>
            </div>

            {/* Section 4: Additional Features Grid */}
            <div className="py-32 px-6 min-h-screen flex items-center">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-20"
                    >
                        <h3 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold mb-4 text-black">
                            And So Much More
                        </h3>
                        <p className="text-gray-500 text-lg font-['Outfit']">
                            Everything you need for a seamless experience
                        </p>
                    </motion.div>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200 shadow-xl shadow-gray-100 rounded-2xl overflow-hidden"
                    >
                        {additionalFeatures.map((f, i) => (
                            <motion.div
                                key={i}
                                variants={itemVariants}
                                className="bg-white p-10 text-center group hover:bg-gray-50 transition-all duration-300"
                            >
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="w-10 h-10 mx-auto mb-6 text-gray-400 group-hover:text-black transition-colors"
                                >
                                    {React.cloneElement(f.icon, { className: "w-full h-full" })}
                                </motion.div>
                                <h4 className="text-lg font-semibold mb-3 font-['Outfit'] text-gray-800 group-hover:text-black transition-colors">{f.title}</h4>
                                <p className="text-gray-500 text-sm font-['Outfit'] leading-relaxed group-hover:text-gray-600 transition-colors">{f.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>


        </div>
    );
}
