import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Download, Calendar, Car, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';

export function MyBookings({ user }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) fetchBookings();
    }, [user]);

    const fetchBookings = async () => {
        try {
            const { data, error } = await supabase
                .from('bookings')
                .select('*, cars(name, image_url, category)')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setBookings(data || []);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const downloadReceipt = (booking) => {
        const doc = new jsPDF();

        doc.setFontSize(22);
        doc.text("LUXE RENTAL - Receipt", 20, 20);

        doc.setFontSize(12);
        doc.text(`Booking Ref: ${booking.booking_reference || booking.id}`, 20, 35);
        doc.text(`Date: ${new Date(booking.created_at).toLocaleDateString()}`, 20, 42);

        doc.setLineWidth(0.5);
        doc.line(20, 50, 190, 50);

        doc.setFontSize(14);
        doc.text(`Vehicle: ${booking.cars?.name}`, 20, 60);
        doc.text(`Category: ${booking.cars?.category}`, 20, 67);

        doc.text(`Total Paid: ₹${booking.total_price}`, 20, 85);

        if (booking.signature_url) {
            doc.addImage(booking.signature_url, 'PNG', 20, 100, 60, 30);
            doc.text("Digitally Signed", 20, 135);
        }

        doc.save(`receipt_${booking.booking_reference || booking.id}.pdf`);
    };

    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [cancelSuccess, setCancelSuccess] = useState(false);

    const onCancelClick = (booking) => {
        setSelectedBooking(booking);
        setShowCancelModal(true);
        setCancelSuccess(false);
    };

    const handleCancelConfirm = async () => {
        if (!selectedBooking) return;

        try {
            const { error } = await supabase
                .from('bookings')
                .update({ status: 'cancelled' })
                .eq('id', selectedBooking.id);

            if (error) throw error;

            setBookings(bookings.map(b =>
                b.id === selectedBooking.id ? { ...b, status: 'cancelled' } : b
            ));
            setCancelSuccess(true);
        } catch (error) {
            console.error('Error cancelling booking:', error);
            alert('Failed to cancel booking');
            setShowCancelModal(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="text-gray-500 font-['Outfit']">Loading your bookings...</div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white pb-20">
            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-12"
                >
                    <h2 className="text-4xl md:text-5xl font-bold font-['Playfair_Display'] text-black mb-4">My Bookings</h2>
                    <p className="text-gray-500 font-['Outfit'] text-lg">Your rental history and active reservations.</p>
                </motion.div>

                {bookings.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-2xl border border-dashed border-gray-200 p-16 text-center"
                    >
                        <Car size={48} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 text-lg font-['Outfit']">You haven't booked any cars yet.</p>
                    </motion.div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((booking, index) => (
                            <motion.div
                                key={booking.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="group bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-lg shadow-gray-100 ring-1 ring-black/5 hover:ring-black/10 transition-all"
                            >
                                <div className="flex flex-col md:flex-row">
                                    {/* Image */}
                                    <div className="w-full md:w-72 h-48 md:h-auto overflow-hidden relative">
                                        <img
                                            src={booking.cars?.image_url}
                                            alt={booking.cars?.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/5 hidden md:block" />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
                                        {/* Info */}
                                        <div className="flex-1 space-y-3">
                                            <h3 className="text-xl font-bold text-gray-900 font-['Playfair_Display']">{booking.cars?.name}</h3>

                                            <div className="flex items-center gap-3 text-gray-500 text-sm font-['Outfit']">
                                                <Calendar size={14} />
                                                <span>{new Date(booking.start_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                                <ChevronRight size={14} />
                                                <span>{new Date(booking.end_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            </div>

                                            <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest font-['Outfit'] ${booking.status === 'cancelled'
                                                ? 'bg-red-50 text-red-600 border border-red-100'
                                                : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                }`}>
                                                {booking.status}
                                            </div>
                                        </div>

                                        {/* Price & Actions */}
                                        <div className="flex flex-col items-end gap-4">
                                            <div className="text-right">
                                                <p className="text-gray-400 text-xs font-['Outfit'] tracking-wider uppercase mb-1">Total</p>
                                                <p className="text-2xl font-light text-black font-['Outfit']">₹{booking.total_price?.toFixed(2)}</p>
                                            </div>

                                            <div className="flex gap-2">
                                                {booking.status !== 'cancelled' && (
                                                    <button
                                                        onClick={() => onCancelClick(booking)}
                                                        className="px-4 py-2 border border-red-100 text-red-500 rounded-xl text-sm hover:bg-red-50 transition-colors font-['Outfit']"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => downloadReceipt(booking)}
                                                    className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-xl transition-colors font-['Outfit'] text-sm shadow-md"
                                                >
                                                    <Download size={14} /> Receipt
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Cancel Modal - Light Theme */}
            <AnimatePresence>
                {showCancelModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white border border-gray-100 rounded-3xl p-8 max-w-md w-full shadow-2xl"
                        >
                            {!cancelSuccess ? (
                                <>
                                    <h3 className="text-2xl font-bold mb-4 text-red-600 font-['Playfair_Display']">Cancel Booking?</h3>
                                    <p className="text-gray-600 mb-6 font-['Outfit']">
                                        Are you sure you want to cancel your booking for <span className="font-bold text-black">{selectedBooking?.cars?.name}</span>?
                                    </p>
                                    <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl mb-8 text-sm text-gray-600 font-['Outfit']">
                                        <span className="font-bold text-black">Note:</span> Your amount of ₹{selectedBooking?.total_price} will be refunded within 24 hours.
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setShowCancelModal(false)}
                                            className="flex-1 py-3 bg-gray-100 border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-200 transition-colors font-['Outfit']"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleCancelConfirm}
                                            className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors font-['Outfit']"
                                        >
                                            Cancel Booking
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-4">
                                    <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <div className="text-emerald-600 text-2xl">✓</div>
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2 text-black font-['Playfair_Display']">Booking Cancelled</h3>
                                    <p className="text-gray-500 mb-8 font-['Outfit']">Your refund process has been initiated.</p>
                                    <button
                                        onClick={() => setShowCancelModal(false)}
                                        className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-900 transition-colors font-['Outfit']"
                                    >
                                        Got It
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
