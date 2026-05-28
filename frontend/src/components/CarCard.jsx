import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, ChevronRight } from 'lucide-react';

export function CarCard({ car, onBook, onDelete, isAdmin }) {
    const [confirmDelete, setConfirmDelete] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white group cursor-pointer h-full flex flex-col border border-gray-100/50"
            onClick={() => !isAdmin && onBook(car)}
        >
            {/* Car Image - Cinematic Style */}
            <div className="aspect-[4/3] overflow-hidden relative">
                <img
                    src={car.image_url || '/hero.png'}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                {/* Gradient Overlay - Keep dark at bottom for white text readability on image */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60" />

                {/* Category Badge */}
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md border border-white/30 text-white px-3 py-1 rounded-full text-[10px] font-['Outfit'] tracking-widest uppercase shadow-sm">
                    {car.category}
                </div>

                {/* Price Tag - Floating on Image */}
                <div className="absolute bottom-4 right-4 text-right">
                    <p className="text-white/80 text-[10px] tracking-widest uppercase font-['Outfit']">From</p>
                    <p className="text-white text-2xl font-light font-['Outfit']">
                        ₹{car.base_price}<span className="text-sm text-white/60">/day</span>
                    </p>
                </div>
            </div>

            {/* Car Info */}
            <div className="p-6 flex-grow flex flex-col">
                <h3 className="text-xl font-bold text-gray-900 mb-1 font-['Outfit'] group-hover:text-black transition-colors">
                    {car.name}
                </h3>

                <div className="flex items-center gap-3 text-gray-500 text-xs font-['Outfit'] tracking-wider uppercase mt-2">
                    <span>{car.transmission || 'Auto'}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                    <span>{car.fuel_type || 'Petrol'}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                    <span>{car.seats || 4} Seats</span>
                </div>

                {/* Spacer */}
                <div className="flex-grow" />

                {/* Actions */}
                {isAdmin ? (
                    <div className="flex gap-2 mt-6" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => onBook(car)}
                            className="flex-1 bg-gray-100 text-gray-900 border border-gray-200 py-3 rounded-xl font-medium hover:bg-gray-200 hover:border-gray-300 transition-all font-['Outfit'] text-sm"
                        >
                            Edit Vehicle
                        </button>

                        {!confirmDelete ? (
                            <button
                                onClick={() => setConfirmDelete(true)}
                                className="px-4 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors border border-red-100"
                            >
                                <Trash2 size={18} />
                            </button>
                        ) : (
                            <button
                                onClick={() => onDelete(car.id)}
                                onMouseLeave={() => setConfirmDelete(false)}
                                className="px-4 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors text-sm"
                            >
                                Sure?
                            </button>
                        )}
                    </div>
                ) : (
                    <motion.div
                        className="mt-6 flex items-center justify-between border-t border-gray-100 pt-6"
                    >
                        <span className="text-gray-900 text-sm font-['Outfit'] group-hover:translate-x-1 transition-transform inline-flex items-center gap-2 font-medium">
                            Book Now <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                        <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center group-hover:bg-black group-hover:border-black transition-all shadow-sm">
                            <ChevronRight size={18} className="text-gray-400 group-hover:text-white transition-colors" />
                        </div>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}
