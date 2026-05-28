import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ReactLenis } from '@studio-freight/react-lenis';
import { CarCard } from './components/CarCard';
import { MultiStepBookingModal } from './components/MultiStepBookingModal';
import { MyBookings } from './components/MyBookings';
import { AdminBookings } from './components/AdminBookings';
import { LoginModal } from './components/LoginModal';
import { AdminPanel } from './components/AdminPanel';
import { SettingsModal } from './components/SettingsModal';
import { ProfileModal } from './components/ProfileModal';
import { HeroSection } from './components/HeroSection';
import { FeaturesSection } from './components/FeaturesSection';
import { CTASection } from './components/CTASection';
import { RentProcessSection } from './components/RentProcessSection';
import { Footer } from './components/Footer';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { TermsOfService } from './components/TermsOfService';
import { AppLifecycle } from './providers/AppLifecycle';
import { Car, Search, Menu, User, LogOut, Plus, Settings, X, Calendar, ChevronRight } from 'lucide-react';
import { supabase } from './lib/supabaseClient';

function App() {
    const [selectedCar, setSelectedCar] = useState(null);
    // Initialize user from localStorage to persist login
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('luxe_user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [showLogin, setShowLogin] = useState(false);
    const [showAdmin, setShowAdmin] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showPrivacy, setShowPrivacy] = useState(false);
    const [showTerms, setShowTerms] = useState(false);

    // Navigation State: 'home', 'my_bookings', 'admin_bookings'
    const [currentView, setCurrentView] = useState('home');

    const [editCar, setEditCar] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Filters
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterTransmission, setFilterTransmission] = useState('All');
    const [filterSeats, setFilterSeats] = useState('All');

    const resetFilters = () => {
        setSearchTerm('');
        setFilterCategory('All');
        setFilterTransmission('All');
        setFilterSeats('All');
    };

    const [cars, setCars] = useState([]);

    const handleUpdateUser = (updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem('luxe_user', JSON.stringify(updatedUser));
    };

    // Fetch cars from Supabase
    const fetchCars = async () => {
        const { data, error } = await supabase.from('cars').select('*');
        if (data) setCars(data);
    };

    useEffect(() => {
        fetchCars();
    }, []);

    // Scroll Logic for Navbar
    const [isScrolled, setIsScrolled] = useState(false);
    const { scrollY } = useScroll();

    // Transform values for the floating text
    const textOpacity = useTransform(scrollY, [0, 300], [0, 1]);
    const textScale = useTransform(scrollY, [0, 300], [0.5, 1]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // ... other state ...

    const handleLogin = (userData) => {
        setUser(userData);
        localStorage.setItem('luxe_user', JSON.stringify(userData));
        setShowLogin(false);
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('luxe_user');
        setShowAdmin(false);
        setShowProfile(false);
        setCurrentView('home');
    };

    const handleEditCar = (car) => {
        setEditCar(car);
        setShowAdmin(true);
    };

    const handleCloseAdmin = () => {
        setShowAdmin(false);
        setEditCar(null);
    };

    const filteredCars = cars.filter(car => {
        const matchesSearch = car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            car.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'All' || car.category === filterCategory;
        const matchesTransmission = filterTransmission === 'All' || car.transmission === filterTransmission;
        const matchesSeats = filterSeats === 'All' || car.seats.toString() === filterSeats;

        return matchesSearch && matchesCategory && matchesTransmission && matchesSeats;
    });

    const categories = ['All', ...new Set(cars.map(c => c.category))];
    const transmissions = ['All', 'Auto', 'Manual'];
    const seats = ['All', '2', '4', '5', '7'];

    const handleDeleteCar = async (carId) => {
        const { error } = await supabase.from('cars').delete().eq('id', carId);
        if (!error) {
            setCars(cars.filter(c => c.id !== carId));
        } else {
            console.error('Error deleting car:', error);
            alert('Failed to delete car. Check console.');
        }
    };

    return (
        <AppLifecycle>
            <ReactLenis root>
                <div className="min-h-screen bg-gray-50 font-sans text-gray-900">

                    {/* Navbar - Transparent only for guest homepage, solid for logged-in users */}
                    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${!user && !isScrolled ? 'bg-transparent py-4' : 'bg-white/90 backdrop-blur-md border-b border-gray-100 py-2'}`}>
                        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <img
                                    src={!user && !isScrolled ? "/logo-w.png" : "/logo-b.png"}
                                    alt="Luxe Rental Logo"
                                    className="h-10 w-auto object-contain"
                                />
                                <span className={`text-xl font-bold tracking-tight ${!user && !isScrolled ? 'text-white' : 'text-black'}`}>LUXE RENTAL</span>

                                {/* Animated Tagline */}
                                <motion.span
                                    style={{ opacity: textOpacity, scale: textScale }}
                                    className="hidden md:inline-block ml-4 text-sm text-gray-400 font-['Playfair_Display'] italic tracking-wide"
                                >
                                    Drive the Extraordinary
                                </motion.span>
                            </div>
                            <div className={`hidden md:flex items-center gap-10 font-medium font-['Outfit'] transition-colors ${!user && !isScrolled ? 'text-white/90' : 'text-gray-900'}`}>
                                {/* Navigation Links */}
                                <button
                                    onClick={() => {
                                        if (!user) {
                                            const section = document.getElementById('rent-process');
                                            if (section) section.scrollIntoView({ behavior: 'smooth' });
                                        } else {
                                            setCurrentView('home');
                                        }
                                    }}
                                    className={`text-sm tracking-wide hover:text-black transition-colors relative group ${currentView === 'home' ? 'font-bold' : ''}`}
                                >
                                    {user?.role === 'admin' ? 'Manage Vehicles' : 'Rent a Car'}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-black transition-all group-hover:w-full"></span>
                                </button>

                                {user ? (
                                    <div className="flex items-center gap-6">
                                        {user.role === 'user' && (
                                            <button
                                                onClick={() => setCurrentView('my_bookings')}
                                                className={`text-sm tracking-wide hover:text-black transition-colors relative group ${currentView === 'my_bookings' ? 'font-bold' : ''}`}
                                            >
                                                My Bookings
                                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-black transition-all group-hover:w-full"></span>
                                            </button>
                                        )}

                                        {user.role === 'admin' && (
                                            <>
                                                <button
                                                    onClick={() => setCurrentView('admin_bookings')}
                                                    className={`text-sm tracking-wide hover:text-black transition-colors relative group ${currentView === 'admin_bookings' ? 'font-bold' : ''}`}
                                                >
                                                    Bookings
                                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-black transition-all group-hover:w-full"></span>
                                                </button>
                                                <button
                                                    onClick={() => setShowSettings(true)}
                                                    className="p-2 rounded-full transition-all bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100"
                                                >
                                                    <Settings size={18} />
                                                </button>
                                                <button
                                                    onClick={() => { setEditCar(null); setShowAdmin(true); }}
                                                    className="bg-black text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-gray-900 transition-all flex items-center gap-2 shadow-lg shadow-black/20"
                                                >
                                                    <Plus size={14} /> Add Car
                                                </button>
                                            </>
                                        )}

                                        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                                            <button
                                                onClick={() => setShowProfile(true)}
                                                className="flex items-center gap-3 px-1 py-1 pr-4 rounded-full transition-all bg-white/80 backdrop-blur-md border border-gray-200/60 shadow-sm hover:shadow-md hover:border-gray-300 group"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center">
                                                    <User size={14} />
                                                </div>
                                                <span className="text-sm font-bold text-gray-800 group-hover:text-black">
                                                    {(user.name || user.email || 'User').split(' ')[0]}
                                                </span>
                                            </button>

                                            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-all" title="Logout">
                                                <LogOut size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setShowLogin(true)}
                                        className={`px-6 py-2.5 rounded-full text-sm font-bold tracking-wide transition-all shadow-lg ${isScrolled ? 'bg-black text-white hover:bg-gray-800 shadow-black/20' : 'bg-white text-black hover:bg-gray-100 shadow-white/20'}`}
                                    >
                                        Sign In
                                    </button>
                                )}
                            </div>
                            <div className={`md:hidden ${!user && !isScrolled ? 'text-white' : 'text-black'}`}>
                                <Menu />
                            </div>
                        </div>
                    </nav>

                    {/* Main Content Area */}
                    <AnimatePresence mode='wait'>
                        {currentView === 'home' && (
                            <motion.div
                                key="home"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                            >
                                {/* GUEST VIEW: Not logged in */}
                                {!user && (
                                    <>
                                        {/* Hero Section */}
                                        <div className="h-screen">
                                            <HeroSection />
                                        </div>

                                        {/* Features Section - It handles its own internal snapping */}
                                        <div>
                                            <FeaturesSection onExploreClick={() => setShowLogin(true)} />
                                        </div>

                                        {/* Rent Process Section */}
                                        <div className="min-h-screen">
                                            <RentProcessSection onGetStarted={() => setShowLogin(true)} />
                                        </div>

                                        {/* Featured Cars Section - Premium Design */}
                                        <div className="py-32 bg-white border-t border-gray-100 min-h-screen flex flex-col justify-center" id="fleet">
                                            <div className="max-w-7xl mx-auto px-6 w-full">
                                                <motion.div
                                                    initial={{ opacity: 0, y: 20 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    viewport={{ once: true }}
                                                    className="text-center mb-16"
                                                >
                                                    <span className="text-gray-500 text-sm tracking-[0.3em] uppercase font-['Outfit'] mb-6 block">
                                                        Our Collection
                                                    </span>
                                                    <h2 className="text-4xl md:text-5xl font-bold mb-4 font-['Playfair_Display'] text-black">Featured Vehicles</h2>
                                                    <p className="text-gray-500 text-lg font-['Outfit']">A glimpse of our premium collection. Sign in to explore more.</p>
                                                </motion.div>

                                                {/* Featured Cars Grid - Premium Cards */}
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    whileInView={{ opacity: 1 }}
                                                    viewport={{ once: true }}
                                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200 shadow-2xl shadow-gray-200 rounded-2xl overflow-hidden"
                                                >
                                                    {cars.slice(0, 4).map((car, index) => (
                                                        <motion.div
                                                            key={car.id}
                                                            initial={{ opacity: 0, y: 30 }}
                                                            whileInView={{ opacity: 1, y: 0 }}
                                                            viewport={{ once: true }}
                                                            transition={{ delay: index * 0.1 }}
                                                            className="bg-white group cursor-pointer h-full flex flex-col"
                                                            onClick={() => setShowLogin(true)}
                                                        >
                                                            {/* Car Image */}
                                                            <div className="aspect-[4/3] overflow-hidden relative">
                                                                <img
                                                                    src={car.image_url || '/hero.png'}
                                                                    alt={car.name}
                                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                                />
                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-60" />
                                                                <div className="absolute top-4 right-4">

                                                                </div>
                                                            </div>

                                                            {/* Car Info */}
                                                            <div className="p-6">
                                                                <h3 className="text-lg font-bold text-gray-900 mb-1 font-['Outfit'] group-hover:text-black transition-colors">
                                                                    {car.name}
                                                                </h3>
                                                                <p className="text-gray-500 text-sm font-['Outfit'] mb-4">{car.category}</p>

                                                                <div className="flex items-center gap-4 text-gray-500 text-xs font-['Outfit']">
                                                                    <span>{car.seats} Seater</span>
                                                                    <span>•</span>
                                                                    <span>{car.fuel}</span>
                                                                    <span>•</span>
                                                                    <span>{car.transmission}</span>
                                                                </div>

                                                                <motion.div
                                                                    className="mt-6 flex items-center gap-2 text-black font-medium text-sm font-['Outfit'] opacity-0 group-hover:opacity-100 transition-opacity"
                                                                >
                                                                    <span>View Details</span>
                                                                    <ChevronRight size={16} />
                                                                </motion.div>
                                                            </div>
                                                        </motion.div>
                                                    ))}
                                                </motion.div>


                                            </div>
                                        </div>

                                        {/* Call to Action Section */}
                                        <CTASection onExploreClick={() => setShowLogin(true)} />

                                        {/* Footer */}
                                        <div>
                                            <Footer onPrivacy={() => setShowPrivacy(true)} onTerms={() => setShowTerms(true)} />
                                        </div>
                                    </>
                                )}

                                {/* LOGGED-IN USER VIEW: Full Fleet with Search/Filters */}
                                {user && (
                                    <div className="pt-24 pb-20 bg-white min-h-screen" id="fleet">
                                        <div className="max-w-7xl mx-auto px-6">
                                            {/* Header - Above Filters */}
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="flex items-center justify-between mb-8"
                                            >
                                                <div>
                                                    <h2 className="text-4xl md:text-5xl font-bold mb-4 font-['Playfair_Display'] text-black">Rent a Car</h2>
                                                    <p className="text-gray-500 text-lg font-['Outfit']">Choose from our exclusive collection of luxury vehicles.</p>
                                                </div>
                                                {user.role === 'admin' && (
                                                    <span className="bg-black text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider">Admin Mode</span>
                                                )}
                                            </motion.div>

                                            {/* Search & Filters */}
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="max-w-4xl mx-auto bg-white p-6 rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/50 mb-12 space-y-4"
                                            >
                                                <div className="flex items-center bg-gray-50 p-2 rounded-xl border border-gray-100 focus-within:border-gray-300 transition-colors">
                                                    <Search className="ml-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search by name or category..."
                                                        className="flex-1 p-3 outline-none bg-transparent text-black placeholder-gray-400 font-['Outfit']"
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                    />
                                                    {(searchTerm || filterCategory !== 'All' || filterTransmission !== 'All' || filterSeats !== 'All') && (
                                                        <button
                                                            onClick={resetFilters}
                                                            className="mr-2 p-2 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-gray-100"
                                                            title="Clear all filters"
                                                        >
                                                            <X size={20} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <select
                                                        className="w-full p-3 bg-gray-50 border border-gray-100 text-gray-700 rounded-lg outline-none focus:border-gray-300 font-['Outfit']"
                                                        value={filterCategory}
                                                        onChange={(e) => setFilterCategory(e.target.value)}
                                                    >
                                                        <option value="All">All Categories</option>
                                                        {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                                                    </select>

                                                    <select
                                                        className="w-full p-3 bg-gray-50 border border-gray-100 text-gray-700 rounded-lg outline-none focus:border-gray-300 font-['Outfit']"
                                                        value={filterTransmission}
                                                        onChange={(e) => setFilterTransmission(e.target.value)}
                                                    >
                                                        <option value="All">Any Gearbox</option>
                                                        {transmissions.filter(t => t !== 'All').map(t => <option key={t} value={t}>{t}</option>)}
                                                    </select>

                                                    <select
                                                        className="w-full p-3 bg-gray-50 border border-gray-100 text-gray-700 rounded-lg outline-none focus:border-gray-300 font-['Outfit']"
                                                        value={filterSeats}
                                                        onChange={(e) => setFilterSeats(e.target.value)}
                                                    >
                                                        <option value="All">Any Seats</option>
                                                        {seats.filter(s => s !== 'All').map(s => <option key={s} value={s}>{s} Seater</option>)}
                                                    </select>
                                                </div>
                                            </motion.div>

                                            {/* Car Grid */}
                                            {filteredCars.length === 0 ? (
                                                <div className="text-center py-20 rounded-xl border border-dashed border-gray-200">
                                                    {cars.length === 0 ? (
                                                        <p className="text-gray-500 text-lg">Loading fleet from Supabase...</p>
                                                    ) : (
                                                        <p className="text-gray-500 text-lg">No cars found matching "{searchTerm}"</p>
                                                    )}
                                                </div>
                                            ) : (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200 rounded-2xl overflow-hidden shadow-2xl shadow-gray-200"
                                                >
                                                    {filteredCars.map(car => (
                                                        <CarCard
                                                            key={car.id}
                                                            car={car}
                                                            isAdmin={user.role === 'admin'}
                                                            onBook={(c) => user.role === 'admin' ? handleEditCar(c) : setSelectedCar(c)}
                                                            onDelete={handleDeleteCar}
                                                        />
                                                    ))}
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {currentView === 'my_bookings' && (
                            <motion.div
                                key="my_bookings"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="pt-24"
                            >
                                <MyBookings user={user} />
                            </motion.div>
                        )}

                        {currentView === 'admin_bookings' && (
                            <motion.div
                                key="admin_bookings"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="pt-24"
                            >
                                <AdminBookings />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Modals */}
                    <MultiStepBookingModal
                        car={selectedCar}
                        isOpen={!!selectedCar}
                        onClose={() => setSelectedCar(null)}
                        user={user}
                        onBookingComplete={() => {
                            // Refetch data or simply log.
                            // Do NOT close modal here so user can download receipt.
                            console.log("Booking completed, showing success screen.");
                        }}
                    />

                    <LoginModal
                        isOpen={showLogin}
                        onClose={() => setShowLogin(false)}
                        onLogin={handleLogin}
                    />

                    {showAdmin && (
                        <AdminPanel
                            onClose={handleCloseAdmin}
                            onCarAdded={fetchCars}
                            carToEdit={editCar}
                        />
                    )}

                    <SettingsModal
                        isOpen={showSettings}
                        onClose={() => setShowSettings(false)}
                    />

                    <ProfileModal
                        isOpen={showProfile}
                        onClose={() => setShowProfile(false)}
                        user={user}
                        onUpdateUser={handleUpdateUser}
                    />

                    <PrivacyPolicy
                        isOpen={showPrivacy}
                        onClose={() => setShowPrivacy(false)}
                    />

                    <TermsOfService
                        isOpen={showTerms}
                        onClose={() => setShowTerms(false)}
                    />
                </div>
            </ReactLenis>
        </AppLifecycle>
    );
}

export default App;
