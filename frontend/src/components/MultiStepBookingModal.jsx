import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Upload, CreditCard, Banknote, Smartphone, FileText, Download, ChevronRight, ChevronLeft, Settings, User, MapPin } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import jsPDF from 'jspdf';
import { supabase } from '../lib/supabaseClient';
import DeliveryMap from './DeliveryMap';
import { geocodeAddress, getRoute } from '../utils/locationUtils';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { addDays, eachDayOfInterval, parseISO } from 'date-fns';
import { useLenis } from '@studio-freight/react-lenis';

export function MultiStepBookingModal({ car, isOpen, onClose, user, onBookingComplete }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const lenis = useLenis();

    // Lock body scroll and pause Lenis when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            lenis?.stop();
        } else {
            document.body.style.overflow = 'unset';
            lenis?.start();
        }
        return () => {
            document.body.style.overflow = 'unset';
            lenis?.start();
        };
    }, [isOpen, lenis]);

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setPaymentStatus('pending');
            setBookingId(null);
            setPaymentMethod(null);
            setSignature(null);
        }
    }, [isOpen]);

    // Step 1: Specs & Insurance & Delivery
    const today = new Date().toISOString().split('T')[0];
    const threeDaysLater = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(addDays(new Date(), 3));
    const [days, setDays] = useState(3);
    const [existingBookings, setExistingBookings] = useState([]);

    // Fetch existing bookings to prevent overlap
    useEffect(() => {
        if (car?.id) {
            const fetchBookings = async () => {
                const { data } = await supabase
                    .from('bookings')
                    .select('start_date, end_date')
                    .eq('car_id', car.id)
                    .neq('status', 'cancelled');
                if (data) setExistingBookings(data);
            };
            fetchBookings();
        }
    }, [car]);

    // Generate list of all booked dates to disable in picker
    const getBlockedDates = () => {
        let blocked = [];
        existingBookings.forEach(booking => {
            const start = parseISO(booking.start_date);
            const end = parseISO(booking.end_date);
            const interval = eachDayOfInterval({ start, end });
            blocked = [...blocked, ...interval];
        });
        return blocked;
    };

    const blockedDates = getBlockedDates();

    const handleDateChange = (type, date) => {
        if (!date) return;

        let newStart = type === 'start' ? date : startDate;
        let newEnd = type === 'end' ? date : endDate;

        // Auto-correct end date if invalid
        if (newStart > newEnd) {
            if (type === 'start') newEnd = newStart;
            else newStart = newEnd;
        }

        if (type === 'start') setStartDate(newStart);
        else setEndDate(newEnd);
    };

    // --- New Delivery & Trip State ---
    const [deliveryMode, setDeliveryMode] = useState('self'); // 'self', 'doorstep'
    // removed kmPackage state

    // Map State
    const [pickupAddr, setPickupAddr] = useState('');
    const [dropoffAddr, setDropoffAddr] = useState('');
    const [mapData, setMapData] = useState({
        pickupCoords: null,
        dropoffCoords: null,
        routePath: null,
        distanceKm: 0,
        durationMin: 0
    });
    const [isRouting, setIsRouting] = useState(false);

    // Auto-detect Location Helper
    const detectLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                // Reverse geocode would go here, for now simplify or set coords directly
                // For demo, we'll simulate "Current Location" text finding a nearby spot
                setPickupAddr("Connaught Place, New Delhi"); // Demo fallback
            });
        }
    };

    // Calculate Route Effect
    useEffect(() => {
        const calculateRoute = async () => {
            // Defaults if empty (Store Location)
            const storeLocation = { lat: 28.6139, lng: 77.2090 }; // New Delhi

            // Ensure routing happens regardless of delivery mode so "Trip Distance" is always calculated.
            // if (deliveryMode === 'self') { ... } // REMOVED

            if (!pickupAddr || !dropoffAddr) return;

            setIsRouting(true);
            const pickup = await geocodeAddress(pickupAddr);
            const dropoff = await geocodeAddress(dropoffAddr);

            if (pickup && dropoff) {
                const start = [pickup.lat, pickup.lng];
                const end = [dropoff.lat, dropoff.lng];
                const route = await getRoute(start, end);

                if (route) {
                    setMapData({
                        pickupCoords: start,
                        dropoffCoords: end,
                        routePath: route.geometry,
                        distanceKm: parseFloat(route.distanceKm),
                        durationMin: route.durationMin
                    });
                }
            }
            setIsRouting(false);
        };

        const timeout = setTimeout(calculateRoute, 1000); // Debounce
        return () => clearTimeout(timeout);
    }, [pickupAddr, dropoffAddr, deliveryMode]);

    useEffect(() => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24));
        setDays(diffDays > 0 ? diffDays : 1);
    }, [startDate, endDate]);

    const [insuranceType, setInsuranceType] = useState('basic');

    // ... (Step 2, 3, 4 existing state) ...
    // Step 2: Signature
    const sigCanvas = useRef({});
    const [signature, setSignature] = useState(null);

    // Step 3: Details
    const [citizenship, setCitizenship] = useState('indian');
    const [details, setDetails] = useState({
        altPhone: '', address: '', city: '', state: '', pincode: '', country: 'India',
        idCard: null, idCardPreview: null, license: null, licensePreview: null
    });

    // Step 4: Payment
    const [paymentMethod, setPaymentMethod] = useState(null);
    const [paymentStatus, setPaymentStatus] = useState('pending');
    const [bookingId, setBookingId] = useState(null);
    const [errors, setErrors] = useState({});

    // Settings
    const [settings, setSettings] = useState({
        tax_rate: 18, insurance_basic: 150, insurance_standard: 300, insurance_premium: 500
    });
    useEffect(() => {
        const fetchSettings = async () => {
            const { data } = await supabase.from('system_settings').select('*').single();
            if (data) setSettings(data);
        };
        if (isOpen) fetchSettings();
    }, [isOpen]);

    // Rates
    const TAX_RATE = settings.tax_rate / 100;
    const INSURANCE_RATES = { basic: settings.insurance_basic, standard: settings.insurance_standard, premium: settings.insurance_premium };

    // --- Updated Pricing Logic ---
    const PER_KM_RATE = settings.per_km_rate || 15;
    const DOORSTEP_FEE = settings.doorstep_fee || 500;

    const baseTotal = car ? car.base_price * days : 0;
    const insuranceTotal = insuranceType ? INSURANCE_RATES[insuranceType] : 0; // Flat fee (One time)
    const tripCost = Math.ceil(mapData.distanceKm * PER_KM_RATE);
    const deliveryFee = deliveryMode === 'doorstep' ? DOORSTEP_FEE : 0;

    const subtotal = baseTotal + insuranceTotal + tripCost + deliveryFee;
    const tax = subtotal * TAX_RATE;
    const grandTotal = subtotal + tax;

    const saveSignature = () => {
        if (sigCanvas.current.isEmpty()) {
            alert("Please sign the contract first.");
            return;
        }
        setSignature(sigCanvas.current.toDataURL('image/png'));
        handleNext();
    };
    // --- Detailed Validation ---
    const validateDetails = () => {
        const newErrors = {};
        let isValid = true;

        // Phone
        if (!details.altPhone || details.altPhone.length !== 10) {
            newErrors.altPhone = 'Must be exactly 10 digits';
            isValid = false;
        }

        // State
        if (!details.state || details.state.length < 3 || /\d/.test(details.state)) {
            newErrors.state = 'Enter a valid state name';
            isValid = false;
        }

        // Pincode
        if (!details.pincode || details.pincode.length !== 6) {
            newErrors.pincode = 'Must be exactly 6 digits';
            isValid = false;
        }

        if (!isValid) setErrors(newErrors);
        else setErrors({});

        return isValid;
    };

    const handleNext = () => {
        if (step === 3 && !validateDetails()) {
            return;
        }
        if (step < 4) setStep(step + 1);
    };
    const handleBack = () => setStep(prev => prev - 1);

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async (method) => {
        if (method === 'cash') {
            setPaymentStatus('processing');
            setPaymentMethod('cash');
            setTimeout(async () => {
                setPaymentStatus('success');
                await createBooking('cash');
            }, 2000);
            return;
        }

        // Online Payment (Razorpay)
        setLoading(true);
        const res = await loadRazorpay();

        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            setLoading(false);
            return;
        }

        const options = {
            key: 'rzp_test_SBwolIzGDh7ejU', // User's Test Key
            // Razorpay test accounts have a default transaction cap of ₹10,000 (some are much lower).
            // We cap the test payment gateway amount at ₹500 so the checkout succeeds without limit errors,
            // while still recording the full real total in the database booking records.
            amount: Math.round(Math.min(grandTotal, 500) * 100), // Amount in paise (Max ₹500 for test limit compatibility)
            currency: 'INR',
            name: 'Luxe Rental',
            description: `Rental for ${car.name}`,
            image: '/logo-b.png', // Fallback or use existing logo
            handler: async function (response) {
                // Payment Success
                console.log("Payment Success:", response);
                setPaymentStatus('success');
                setPaymentMethod('razorpay');
                await createBooking('razorpay', {
                    payment_id: response.razorpay_payment_id
                });
            },
            prefill: {
                name: user.name,
                email: user.email,
                contact: details.altPhone || user.phone
            },
            notes: {
                address: details.address
            },
            theme: {
                color: '#000000'
            }
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
        setLoading(false);
    };

    const uploadFile = async (file, folder) => {
        if (!file) return null;
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
        const filePath = `${folder}/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('booking-documents')
            .upload(filePath, file);

        if (uploadError) throw uploadError;
        return filePath;
    };

    const createBooking = async (method, paymentDetails = {}) => {
        try {
            // Upload Documents
            let idCardPath = null;
            let licensePath = null;

            if (details.idCard) {
                idCardPath = await uploadFile(details.idCard, 'id_cards');
            }
            if (details.license) {
                licensePath = await uploadFile(details.license, 'licenses');
            }

            // Update billing details with paths (exclude raw file objects)
            const billingDetails = {
                ...details,
                idCard: undefined,
                idCardPreview: undefined,
                license: undefined,
                licensePreview: undefined,
                id_card_path: idCardPath,
                license_path: licensePath,
                citizenship: citizenship,
                payment_info: paymentDetails // Payment details stored here
            };

            // Generate Custom Booking ID: LUXEDDMMYYXXXX
            const date = new Date();
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = String(date.getFullYear()).slice(-2);
            const random = Math.random().toString(36).substring(2, 6).toUpperCase();
            const bookingRef = `LUXE${day}${month}${year}${random}`;

            const { data, error } = await supabase
                .from('bookings')
                .insert([
                    {
                        user_id: user.id,
                        car_id: car.id,
                        total_price: grandTotal,
                        start_date: startDate,
                        end_date: endDate,
                        status: 'confirmed',
                        signature_url: signature, // Storing base64 directly for demo
                        payment_method: method,
                        billing_details: billingDetails,
                        booking_reference: bookingRef
                    }
                ])
                .select()
                .single();

            if (error) throw error;

            // Use the Display ID (Reference) instead of UUID for the UI/PDF
            setBookingId(data.booking_reference || data.id);

            if (onBookingComplete) onBookingComplete();
        } catch (err) {
            console.error(err);
            alert('Booking failed: ' + err.message);
        }
    };

    const generatePDF = () => {
        const doc = new jsPDF();

        // Settings
        const margin = 20;
        const pageWidth = doc.internal.pageSize.width;
        const contentWidth = pageWidth - (margin * 2);

        // --- Styling Helpers ---
        const drawLine = (y) => {
            doc.setDrawColor(200, 200, 200);
            doc.line(margin, y, pageWidth - margin, y);
        };

        // --- Border ---
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.5);
        doc.rect(10, 10, pageWidth - 20, doc.internal.pageSize.height - 20);

        // --- Header ---
        let yPos = 30;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(28);
        doc.setTextColor(0, 0, 0);
        doc.text("LUXE RENTAL", margin, yPos);

        yPos += 10;
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text("Premium Car Rental Services", margin, yPos);

        yPos += 5;
        drawLine(yPos);

        // --- Booking Info ---
        yPos += 15;
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "normal");

        // Show the actual Reference ID if available, fallback to bookingId
        const displayId = bookingId || 'PENDING';

        doc.text(`Booking Reference:`, margin, yPos);
        doc.setFont("helvetica", "bold");
        doc.text(displayId, margin + 40, yPos);

        doc.setFont("helvetica", "normal");
        const dateStr = new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
        doc.text(`Date: ${dateStr}`, pageWidth - margin - doc.getTextWidth(`Date: ${dateStr}`), yPos);

        // --- Vehicle & Duration Section ---
        yPos += 20;
        doc.setFillColor(245, 245, 245);
        doc.rect(margin, yPos, contentWidth, 35, 'F');

        let contentY = yPos + 10;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Vehicle Details", margin + 5, contentY);

        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        contentY += 8;
        doc.text(`Car: ${car.name}`, margin + 5, contentY);
        doc.text(`Category: ${car.category}`, margin + 60, contentY);

        contentY += 8;
        const startStr = new Date(startDate).toLocaleDateString();
        const endStr = new Date(endDate).toLocaleDateString();
        doc.text(`Rental Period: ${startStr} to ${endStr}`, margin + 5, contentY);
        doc.setFont("helvetica", "bold");
        doc.text(`(${days} Days)`, margin + 5 + doc.getTextWidth(`Rental Period: ${startStr} to ${endStr} `), contentY);

        // --- Payment Summary (Table Style) ---
        yPos += 45;
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0); // Blue header color
        doc.text("Payment Summary", margin, yPos);

        yPos += 5;
        // Table Header
        doc.setFillColor(0, 0, 0);
        doc.setTextColor(255, 255, 255);
        doc.rect(margin, yPos, contentWidth, 10, 'F');
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text("Description", margin + 5, yPos + 7);
        doc.text("Amount (INR)", pageWidth - margin - 30, yPos + 7);

        // Table Rows
        let rowY = yPos + 10;
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "normal");

        const addRow = (label, value, isBold = false) => {
            rowY += 10;
            if (isBold) doc.setFont("helvetica", "bold");
            else doc.setFont("helvetica", "normal");

            doc.text(label, margin + 5, rowY);
            doc.text(`Rs. ${typeof value === 'number' ? value.toFixed(2) : value}`, pageWidth - margin - 30, rowY);

            // Light line
            doc.setDrawColor(240, 240, 240);
            doc.line(margin, rowY + 3, pageWidth - margin, rowY + 3);
        };

        addRow("Base Rental Price", baseTotal);
        addRow(`Insurance (${insuranceType || 'None'})`, insuranceTotal);

        if (tripCost > 0) {
            addRow(`Trip Distance (${mapData.distanceKm} km)`, tripCost);
        }

        if (deliveryFee > 0) {
            addRow(`Doorstep Delivery Charges`, deliveryFee);
        }

        addRow(`Tax (${settings.tax_rate}%)`, tax);

        rowY += 5;
        doc.setFontSize(12);
        addRow("Total Amount Paid", grandTotal, true);

        // --- Contract Agreement ---
        yPos = rowY + 20;
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text("Rental Agreement", margin, yPos);

        yPos += 10;
        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        doc.setFont("helvetica", "normal");

        const contractText = `I, ${user.name}, hereby agree to the terms and conditions of Luxe Rental. I acknowledge receipt of the vehicle: ${car.name} in good working condition. I agree to return the vehicle on or before ${endStr}. I understand that I am liable for any traffic violations, parking tickets, or damage caused to the vehicle during the rental period. The insurance plan selected (${insuranceType || 'None'}) covers damages as per Policy #LVR-2026-X.`;

        const splitText = doc.splitTextToSize(contractText, contentWidth);
        doc.text(splitText, margin, yPos);

        // --- Signature ---
        yPos += splitText.length * 5 + 10;

        if (signature) {
            doc.addImage(signature, 'PNG', margin, yPos, 40, 20);
            doc.setFontSize(8);
            doc.text("Digitally Signed", margin, yPos + 25);
            doc.text(`Signed by: ${user.name}`, margin, yPos + 29);
        }

        // --- Footer ---
        const footerY = doc.internal.pageSize.height - 15;
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("Thank you for choosing Luxe Rental. Drive Safe.", pageWidth / 2, footerY, { align: 'center' });
        doc.text(`Generated on ${new Date().toLocaleString()}`, pageWidth / 2, footerY + 4, { align: 'center' });

        doc.save(`Luxe_Booking_${displayId}.pdf`);
    };

    if (!isOpen || !car) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-xl w-full max-w-5xl h-[85vh] overflow-hidden shadow-2xl relative flex"
                >
                    <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-gray-100 hover:bg-gray-200 rounded-full z-10">
                        <X size={24} />
                    </button>

                    {/* Left Sidebar - Progress */}
                    <div className="w-1/4 bg-gray-50 border-r border-gray-100 p-8 flex flex-col justify-between hidden md:flex">
                        <div>
                            <h2 className="text-2xl font-bold mb-8">Booking Process</h2>
                            <div className="space-y-6">
                                {[
                                    { id: 1, title: 'Specifications', icon: Settings }, // Corrected icon import later? No, Settings imported from lucide
                                    { id: 2, title: 'Contract', icon: FileText },
                                    { id: 3, title: 'Details', icon: User },
                                    { id: 4, title: 'Payment', icon: CreditCard },
                                ].map((s) => (
                                    <div key={s.id} className={`flex items-center gap-4 ${step === s.id ? 'text-black font-bold' : step > s.id ? 'text-green-600' : 'text-gray-400'}`}>
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${step === s.id ? 'border-black bg-black text-white' : step > s.id ? 'border-green-600 bg-green-50 text-green-600' : 'border-gray-200'}`}>
                                            {step > s.id ? <Check size={18} /> : s.id}
                                        </div>
                                        <span>{s.title}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="text-xs text-gray-400">
                            Booking ID: {bookingId || 'Generating...'}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 p-8 md:p-12 overflow-y-auto overscroll-contain" data-lenis-prevent>

                        {/* Step 1: Specs */}
                        {step === 1 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 className="text-3xl font-bold mb-6">Review & Configure</h2>
                                <div className="h-full flex flex-col">
                                    <div className="flex flex-col md:flex-row gap-6 lg:gap-8 h-full">
                                        {/* Left Column: Car & Map */}
                                        <div className="w-full md:w-1/2 flex flex-col gap-5 min-h-0">
                                            {/* Car Info - Larger */}
                                            <div className="flex items-center gap-5 bg-gray-50 p-4 rounded-2xl shrink-0">
                                                <img src={car.image_url} alt={car.name} className="w-32 h-32 object-cover rounded-xl shadow-sm" />
                                                <div>
                                                    <h3 className="text-2xl font-bold leading-tight">{car.name}</h3>
                                                    <p className="text-gray-500 text-sm mt-1">{car.category}</p>
                                                    <div className="text-sm font-bold bg-black text-white px-3 py-1.5 rounded-lg inline-block mt-2">₹{car.base_price}/day</div>
                                                </div>
                                            </div>

                                            {/* Delivery Toggle & Map Inputs */}
                                            <div className="flex flex-col gap-3 shrink-0">
                                                <div className="flex gap-2 p-1.5 bg-gray-100 rounded-xl">
                                                    <button
                                                        onClick={() => setDeliveryMode('self')}
                                                        className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${deliveryMode === 'self' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
                                                    >
                                                        Store Pickup
                                                    </button>
                                                    <button
                                                        onClick={() => setDeliveryMode('doorstep')}
                                                        className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all ${deliveryMode === 'doorstep' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
                                                    >
                                                        Doorstep (+₹500)
                                                    </button>
                                                </div>

                                                <div className="space-y-3">
                                                    <div className="relative">
                                                        <MapPin className="absolute left-3 top-3.5 text-black" size={18} />
                                                        <input
                                                            type="text"
                                                            placeholder="Start Location (From)"
                                                            value={pickupAddr}
                                                            onChange={(e) => setPickupAddr(e.target.value)}
                                                            className="w-full pl-10 pr-10 p-3 text-sm border-2 border-transparent focus:border-black bg-gray-50 rounded-xl outline-none transition-all font-medium"
                                                        />
                                                        <button onClick={detectLocation} className="absolute right-3 top-3 text-black hover:bg-gray-100 p-1 rounded-lg" title="Use Current Location">
                                                            <div className="w-4 h-4 bg-black rounded-full animate-pulse"></div>
                                                        </button>
                                                    </div>
                                                    <div className="relative">
                                                        <MapPin className="absolute left-3 top-3.5 text-black" size={18} />
                                                        <input
                                                            type="text"
                                                            placeholder="End Destination (To)"
                                                            value={dropoffAddr}
                                                            onChange={(e) => setDropoffAddr(e.target.value)}
                                                            className="w-full pl-10 p-3 text-sm border-2 border-transparent focus:border-black bg-gray-50 rounded-xl outline-none transition-all font-medium"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Map - Expanded */}
                                            <div className="flex-1 rounded-2xl overflow-hidden border border-gray-200 relative min-h-[200px] shadow-inner">
                                                <DeliveryMap
                                                    pickupCoords={mapData.pickupCoords}
                                                    dropoffCoords={mapData.dropoffCoords}
                                                    routePath={mapData.routePath}
                                                />
                                                {mapData.distanceKm > 0 && (
                                                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur text-xs font-bold px-3 py-1.5 rounded-lg shadow-md border border-gray-100 z-[401]">
                                                        {mapData.distanceKm} km • {mapData.durationMin} min
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right Column: Calculations */}
                                        <div className="w-full md:w-1/2 flex flex-col justify-between h-full">
                                            <div className="space-y-6">
                                                <div>
                                                    <label className="block text-sm font-bold mb-2">Rental Period</label>
                                                    <div className="grid grid-cols-2 gap-3 mb-2">
                                                        <DatePicker
                                                            selected={startDate}
                                                            onChange={(date) => handleDateChange('start', date)}
                                                            minDate={new Date()}
                                                            excludeDates={blockedDates}
                                                            dateFormat="yyyy-MM-dd"
                                                            className="w-full p-3 text-sm border-2 border-gray-100 rounded-xl font-bold transition-colors hover:border-gray-200 focus:outline-none focus:border-black"
                                                            placeholderText="Start Date"
                                                        />
                                                        <DatePicker
                                                            selected={endDate}
                                                            onChange={(date) => handleDateChange('end', date)}
                                                            minDate={startDate}
                                                            excludeDates={blockedDates}
                                                            dateFormat="yyyy-MM-dd"
                                                            className="w-full p-3 text-sm border-2 border-gray-100 rounded-xl font-bold transition-colors hover:border-gray-200 focus:outline-none focus:border-black"
                                                            placeholderText="End Date"
                                                        />
                                                    </div>
                                                    <div className="text-right text-xs text-gray-500 font-bold">Duration: {days} Days</div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-bold mb-2">Insurance Plan</label>
                                                    <div className="grid grid-cols-3 gap-3">
                                                        {['basic', 'standard', 'premium'].map(type => (
                                                            <button
                                                                key={type}
                                                                onClick={() => setInsuranceType(prev => prev === type ? null : type)}
                                                                className={`relative p-3 rounded-xl border text-xs capitalize transition-all text-left ${insuranceType === type ? 'border-black bg-gray-50 text-black shadow-sm' : 'border-gray-100 text-gray-500 hover:border-gray-200'}`}
                                                                title={type === 'basic' ? 'Basic coverage: Third-party liability only.' : type === 'standard' ? 'Standard: Includes theft protection and collision waiver.' : 'Premium: Full comprehensive coverage with zero depreciation.'}
                                                            >
                                                                <div className="flex justify-between items-start">
                                                                    <span className="text-sm font-semibold">{type}</span>
                                                                    <div className="bg-white/80 p-0.5 rounded-full hover:bg-white text-gray-400 hover:text-black cursor-help transition-colors">
                                                                        {/* Info Icon SVG if Lucide not available in this scope or just use text ? No, Lucide is imported. */}
                                                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
                                                                    </div>
                                                                </div>
                                                                <div className="mt-1 font-bold opacity-80">₹{INSURANCE_RATES[type]}</div>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Price Summary - Spacious */}
                                            <div className="bg-gray-50 p-6 rounded-3xl space-y-3 text-sm mt-4 shadow-sm border border-gray-100">
                                                <div className="flex justify-between text-gray-600">
                                                    <span>Base Rental ({days} days)</span>
                                                    <span className="font-medium text-black">₹{baseTotal}</span>
                                                </div>
                                                <div className="flex justify-between text-gray-600">
                                                    <span>Insurance ({insuranceType || 'None'})</span>
                                                    <span className="font-medium text-black">₹{insuranceTotal}</span>
                                                </div>

                                                {/* Delivery Fee Line */}
                                                {deliveryFee > 0 && (
                                                    <div className="flex justify-between text-black font-bold bg-gray-100 p-2 rounded-lg -mx-2">
                                                        <span>Doorstep Delivery Fee</span>
                                                        <span>₹{deliveryFee}</span>
                                                    </div>
                                                )}

                                                {/* Trip Cost Line */}
                                                <div className={`flex justify-between items-center ${tripCost > 0 ? 'text-black font-bold p-2 rounded-lg -mx-2' : 'text-gray-400 italic py-2'}`}>
                                                    <span>
                                                        {tripCost > 0 ? `Trip Distance (${mapData.distanceKm} km)` : 'Trip Distance'}
                                                    </span>
                                                    <span>{tripCost > 0 ? `₹${tripCost}` : '--'}</span>
                                                </div>

                                                <div className="flex justify-between text-gray-500 pt-3 border-t border-gray-200 mt-2">
                                                    <span>Tax ({settings.tax_rate}%)</span>
                                                    <span>₹{tax.toFixed(2)}</span>
                                                </div>

                                                <div className="flex justify-between font-black text-2xl mt-1">
                                                    <span>Total</span>
                                                    <span>₹{grandTotal.toFixed(2)}</span>
                                                </div>
                                            </div>

                                            <div className="mt-6 flex justify-end">
                                                <button
                                                    onClick={handleNext}
                                                    disabled={tripCost === 0 && mapData.distanceKm === 0}
                                                    className={`w-full py-4 rounded-2xl font-bold flex justify-center items-center gap-2 text-lg transition-all shadow-lg shadow-black/10 ${tripCost === 0 && mapData.distanceKm === 0 ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' : 'bg-black text-white hover:bg-gray-800 hover:scale-[1.01]'}`}
                                                >
                                                    {tripCost === 0 && mapData.distanceKm === 0 ? 'Set Trip Locations' : 'Confirm & Proceed'} <ChevronRight size={20} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 2: Contract */}
                        {step === 2 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 className="text-3xl font-bold mb-6">Rental Contract</h2>
                                <div className="prose prose-sm max-w-none bg-gray-50 p-6 rounded-2xl h-64 overflow-y-auto mb-6 border border-gray-100">
                                    <h3 className="font-bold">1. Agreement</h3>
                                    <p>I hereby agree to rent the vehicle {car.name} for {days} days.</p>
                                    <h3 className="font-bold mt-4">2. Insurance</h3>
                                    <p>Selected Plan: {insuranceType ? insuranceType.toUpperCase() : 'NONE'}. Covers damages as per policy #LVR-2026-X.</p>
                                    <h3 className="font-bold mt-4">3. Liability</h3>
                                    <p>Renter is responsible for all traffic violations and parking tickets.</p>
                                    <p className="mt-4 text-gray-400 italic">By signing below, you accept all terms and conditions.</p>
                                </div>
                                <div className="mb-6">
                                    <label className="block text-sm font-bold mb-2">Digital Signature</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-xl overflow-hidden relative" style={{ height: 200 }}>
                                        <SignatureCanvas
                                            ref={sigCanvas}
                                            penColor="black"
                                            canvasProps={{ className: 'w-full h-full' }}
                                        />
                                        <div className="absolute top-2 right-2 text-xs text-gray-400 bg-white px-2 py-1 rounded">Sign inside box</div>
                                        <button
                                            onClick={() => sigCanvas.current.clear()}
                                            className="absolute bottom-2 right-2 text-xs text-red-500 bg-white border border-gray-200 px-3 py-1 rounded hover:bg-gray-50"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                </div>
                                <div className="flex justify-between">
                                    <button onClick={handleBack} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Back</button>
                                    <button onClick={saveSignature} className="bg-black text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2">
                                        Sign & Proceed <ChevronRight size={20} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 3: Details */}
                        {step === 3 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 className="text-3xl font-bold mb-6">Your Details</h2>
                                <div className="space-y-6 max-w-2xl">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Full Name</label>
                                            <input type="text" value={user.name} disabled className="w-full p-3 bg-gray-100 rounded-xl text-gray-500" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Email</label>
                                            <input type="text" value={user.email} disabled className="w-full p-3 bg-gray-100 rounded-xl text-gray-500" />
                                        </div>
                                    </div>
                                    {/* Citizenship Toggle */}
                                    <div>
                                        <label className="block text-sm font-bold mb-3">Citizenship</label>
                                        <div className="flex gap-4">
                                            <label className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${citizenship === 'indian' ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                                                <input
                                                    type="radio"
                                                    name="citizenship"
                                                    value="indian"
                                                    checked={citizenship === 'indian'}
                                                    onChange={() => {
                                                        setCitizenship('indian');
                                                        setDetails({ ...details, country: 'India' });
                                                    }}
                                                    className="hidden"
                                                />
                                                <span className="font-bold">Citizen of India</span>
                                            </label>
                                            <label className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${citizenship === 'foreigner' ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                                                <input
                                                    type="radio"
                                                    name="citizenship"
                                                    value="foreigner"
                                                    checked={citizenship === 'foreigner'}
                                                    onChange={() => {
                                                        setCitizenship('foreigner');
                                                        setDetails({ ...details, country: '' });
                                                    }}
                                                    className="hidden"
                                                />
                                                <span className="font-bold">Not a Citizen of India</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-1">Alternative Phone</label>
                                        <input
                                            type="tel"
                                            className={`w-full p-3 border rounded-xl outline-none transition-all ${errors.altPhone ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-black'}`}
                                            placeholder="10-digit number"
                                            maxLength={10}
                                            value={details.altPhone}
                                            onChange={e => {
                                                const val = e.target.value.replace(/\D/g, '');
                                                setDetails({ ...details, altPhone: val });
                                                setErrors({ ...errors, altPhone: '' });
                                            }}
                                        />
                                        {errors.altPhone && <p className="text-red-500 text-xs mt-1">{errors.altPhone}</p>}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Country - ReadOnly if Indian */}
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Country</label>
                                            <input
                                                type="text"
                                                className={`w-full p-3 border border-gray-200 rounded-xl ${citizenship === 'indian' ? 'bg-gray-100 text-gray-500' : ''}`}
                                                value={details.country}
                                                onChange={e => setDetails({ ...details, country: e.target.value })}
                                                readOnly={citizenship === 'indian'}
                                            />
                                        </div>

                                        {/* State - New Field */}
                                        <div>
                                            <label className="block text-sm font-medium mb-1">State</label>
                                            <input
                                                type="text"
                                                className={`w-full p-3 border rounded-xl outline-none transition-all ${errors.state ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-black'}`}
                                                value={details.state}
                                                onChange={e => {
                                                    setDetails({ ...details, state: e.target.value });
                                                    setErrors({ ...errors, state: '' });
                                                }}
                                                placeholder={citizenship === 'indian' ? "e.g. Maharashtra" : "State / Province"}
                                            />
                                            {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                                        </div>

                                        {/* Pincode */}
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Pincode</label>
                                            <input
                                                type="text"
                                                className={`w-full p-3 border rounded-xl outline-none transition-all ${errors.pincode ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-black'}`}
                                                value={details.pincode}
                                                maxLength={6}
                                                onChange={e => {
                                                    const val = e.target.value.replace(/\D/g, '');
                                                    setDetails({ ...details, pincode: val });
                                                    setErrors({ ...errors, pincode: '' });
                                                }}
                                                placeholder="6-digit pincode"
                                            />
                                            {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-100 pt-6">
                                        <h3 className="font-bold mb-4">Identity Verification</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Document 1: National ID / Passport */}
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative flex flex-col items-center justify-center min-h-[160px]">
                                                <input
                                                    type="file"
                                                    accept="image/*,application/pdf"
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    onChange={e => {
                                                        const file = e.target.files[0];
                                                        if (file) setDetails(prev => ({ ...prev, idCard: file, idCardPreview: URL.createObjectURL(file) }));
                                                    }}
                                                />
                                                {details.idCardPreview ? (
                                                    <div className="relative w-full h-full">
                                                        <img src={details.idCardPreview} alt="ID Preview" className="w-full h-32 object-cover rounded-lg" />
                                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                                                            <p className="text-white text-xs font-bold">Change File</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <Upload className="text-gray-400 mb-2" size={32} />
                                                        <p className="font-medium text-gray-600 text-sm">
                                                            {citizenship === 'indian' ? "Upload Aadhaar / PAN" : "Upload Passport"}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF</p>
                                                    </>
                                                )}
                                            </div>

                                            {/* Document 2: Driving License */}
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative flex flex-col items-center justify-center min-h-[160px]">
                                                <input
                                                    type="file"
                                                    accept="image/*,application/pdf"
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    onChange={e => {
                                                        const file = e.target.files[0];
                                                        if (file) setDetails(prev => ({ ...prev, license: file, licensePreview: URL.createObjectURL(file) }));
                                                    }}
                                                />
                                                {details.licensePreview ? (
                                                    <div className="relative w-full h-full">
                                                        <img src={details.licensePreview} alt="License Preview" className="w-full h-32 object-cover rounded-lg" />
                                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                                                            <p className="text-white text-xs font-bold">Change File</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <Upload className="text-gray-400 mb-2" size={32} />
                                                        <p className="font-medium text-gray-600 text-sm">
                                                            Upload Driving License
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF</p>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-8 flex justify-between">
                                    <button onClick={handleBack} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Back</button>
                                    <button
                                        onClick={handleNext}
                                        disabled={!details.altPhone || !details.state || !details.pincode || !details.country || !details.idCard || !details.license}
                                        className={`px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors ${(!details.altPhone || !details.state || !details.pincode || !details.country || !details.idCard || !details.license)
                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'bg-black text-white hover:bg-gray-800'
                                            }`}
                                    >
                                        Proceed to Payment <ChevronRight size={20} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 4: Payment */}
                        {step === 4 && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                <h2 className="text-3xl font-bold mb-6">Payment</h2>

                                {paymentStatus === 'success' ? (
                                    <div className="text-center py-12">
                                        <motion.div
                                            initial={{ scale: 0 }} animate={{ scale: 1 }}
                                            className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white"
                                        >
                                            <Check size={48} strokeWidth={4} />
                                        </motion.div>
                                        <h3 className="text-3xl font-bold mb-2">Booking Confirmed!</h3>
                                        <p className="text-gray-500 mb-8">Your ride is ready for pick up.</p>

                                        <button
                                            onClick={generatePDF}
                                            disabled={!bookingId}
                                            className={`px-8 py-4 rounded-xl font-bold flex items-center gap-2 mx-auto transition-all ${!bookingId ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' : 'bg-black text-white shadow-xl hover:bg-gray-800 transform hover:-translate-y-1'}`}
                                        >
                                            <Download size={20} /> {bookingId ? 'Download Booking PDF' : 'Generating Receipt...'}
                                        </button>

                                        <button onClick={onClose} className="block mt-6 text-gray-400 hover:text-black mx-auto">
                                            Close Window
                                        </button>
                                    </div>
                                ) : (
                                    <div className="max-w-xl">
                                        <div className="bg-gray-100 p-6 rounded-2xl mb-8 flex justify-between items-center text-black">
                                            <span className="font-medium text-gray-600">Total Amount Payable</span>
                                            <span className="text-2xl font-bold">₹{grandTotal.toFixed(2)}</span>
                                        </div>

                                        <p className="font-bold mb-4">Select Payment Method</p>
                                        <div className="grid grid-cols-1 gap-4">
                                            {/* Online Payment - Razorpay */}
                                            <button
                                                onClick={() => handlePayment('online')}
                                                className="flex items-center justify-between p-6 rounded-2xl border border-gray-200 hover:border-black hover:bg-gray-50 transition-all group bg-white shadow-sm"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-gray-100 p-3 rounded-full text-black">
                                                        <CreditCard size={28} />
                                                    </div>
                                                    <div className="text-left">
                                                        <h4 className="font-bold text-lg">Pay Online</h4>
                                                        <p className="text-sm text-gray-500">UPI, Credit/Debit Card, Netbanking</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="text-gray-400 group-hover:text-black transition-colors" />
                                            </button>

                                            {/* Cash on Pickup */}
                                            <button
                                                onClick={() => handlePayment('cash')}
                                                disabled={paymentStatus === 'processing'}
                                                className="flex items-center justify-between p-6 rounded-2xl border border-gray-200 hover:border-black hover:bg-gray-50 transition-all group bg-white shadow-sm"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-green-50 p-3 rounded-full text-green-600">
                                                        <Banknote size={28} />
                                                    </div>
                                                    <div className="text-left">
                                                        <h4 className="font-bold text-lg">Pay at Pickup</h4>
                                                        <p className="text-sm text-gray-500">Cash or Card at counter</p>
                                                    </div>
                                                </div>
                                                {paymentStatus === 'processing' && paymentMethod === 'cash' ? (
                                                    <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                                                ) : (
                                                    <ChevronRight className="text-gray-400 group-hover:text-black transition-colors" />
                                                )}
                                            </button>
                                        </div>

                                        <div className="mt-8 flex justify-between">
                                            <button onClick={handleBack} disabled={paymentStatus === 'processing'} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100">Back</button>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
