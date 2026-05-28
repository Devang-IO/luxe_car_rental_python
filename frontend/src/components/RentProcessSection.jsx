import React from 'react';
import { motion } from 'framer-motion';
import { Car, FileText, CreditCard, KeyRound } from 'lucide-react';

export function RentProcessSection({ onGetStarted }) {
    const steps = [
        {
            number: "01",
            icon: <Car strokeWidth={1.5} />,
            title: "Select Your Car",
            desc: "Browse our premium fleet and choose the perfect vehicle for your needs. Filter by category, price, or features."
        },
        {
            number: "02",
            icon: <FileText strokeWidth={1.5} />,
            title: "Upload National ID",
            desc: "Quick and secure verification. Simply upload your Aadhaar card for instant identity verification."
        },
        {
            number: "03",
            icon: <CreditCard strokeWidth={1.5} />,
            title: "Sign & Pay",
            desc: "Review and sign the rental agreement digitally. Complete payment securely online."
        },
        {
            number: "04",
            icon: <KeyRound strokeWidth={1.5} />,
            title: "Drive Away",
            desc: "We deliver the car to your doorstep or pick it up from our location. You're ready to hit the road!"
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
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6, ease: "easeOut" }
        }
    };

    return (
        <div id="rent-process" className="bg-white text-gray-900 min-h-screen flex items-center border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-20"
                >
                    <span className="text-gray-500 text-sm tracking-[0.3em] uppercase font-['Outfit'] mb-6 block">
                        How It Works
                    </span>
                    <h2 className="text-4xl md:text-5xl font-bold font-['Playfair_Display'] mb-6 text-black">
                        Rent a Car in 4 Simple Steps
                    </h2>
                    <p className="text-gray-500 text-lg font-['Outfit'] max-w-2xl mx-auto">
                        From browsing to driving, we've made the entire process seamless and effortless.
                    </p>
                </motion.div>

                {/* Steps Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200 shadow-2xl shadow-gray-200/50 rounded-2xl overflow-hidden"
                >
                    {steps.map((step, index) => (
                        <motion.div
                            key={index}
                            variants={itemVariants}
                            className="bg-white p-10 group hover:bg-gray-50 transition-all duration-300 relative"
                        >
                            {/* Step Number */}
                            <div className="absolute top-6 right-6 text-6xl font-bold text-gray-100 group-hover:text-gray-200 transition-colors font-['Outfit']">
                                {step.number}
                            </div>

                            {/* Icon */}
                            <motion.div
                                whileHover={{ scale: 1.1 }}
                                className="w-12 h-12 text-gray-400 group-hover:text-black transition-colors mb-8 relative z-10"
                            >
                                {React.cloneElement(step.icon, { className: "w-full h-full" })}
                            </motion.div>

                            {/* Content */}
                            <h3 className="text-xl font-semibold mb-4 font-['Outfit'] group-hover:text-black transition-colors relative z-10 text-gray-800">
                                {step.title}
                            </h3>
                            <p className="text-gray-500 text-sm leading-relaxed font-['Outfit'] group-hover:text-gray-600 transition-colors relative z-10">
                                {step.desc}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}
