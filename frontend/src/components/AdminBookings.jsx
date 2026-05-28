import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Search, Calendar, User, CheckCircle, XCircle } from 'lucide-react';

export function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchAllBookings();
    }, []);

    const fetchAllBookings = async () => {
        try {
            // 1. Fetch Bookings first (without users join to avoid FK error)
            const { data: bookingsData, error: bookingsError } = await supabase
                .from('bookings')
                .select('*, cars(name)')
                .order('created_at', { ascending: false });

            if (bookingsError) throw bookingsError;

            // 2. Extract user IDs and fetch user details manually
            const userIds = [...new Set(bookingsData.map(b => b.user_id).filter(Boolean))];

            let usersMap = {};
            if (userIds.length > 0) {
                const { data: usersData, error: usersError } = await supabase
                    .from('users')
                    .select('id, name, email')
                    .in('id', userIds);

                if (!usersError && usersData) {
                    usersMap = usersData.reduce((acc, user) => {
                        acc[user.id] = user;
                        return acc;
                    }, {});
                }
            }

            // 3. Merge data
            const mergedBookings = bookingsData.map(booking => ({
                ...booking,
                users: usersMap[booking.user_id] || { name: 'Unknown', email: 'N/A' }
            }));

            setBookings(mergedBookings);
        } catch (error) {
            console.error('Error fetching all bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter logic
    const filteredBookings = bookings.filter(b =>
        b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.cars?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.users?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.users?.name && b.users.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="text-3xl font-bold">Booking Management</h2>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search Booking ID, Car, or User..."
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-bold text-gray-500">Booking Ref</th>
                                <th className="p-4 font-bold text-gray-500">Customer</th>
                                <th className="p-4 font-bold text-gray-500">Vehicle</th>
                                <th className="p-4 font-bold text-gray-500">Dates</th>
                                <th className="p-4 font-bold text-gray-500">Payment</th>
                                <th className="p-4 font-bold text-gray-500">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-400">Loading records...</td></tr>
                            ) : filteredBookings.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-400">No matching bookings found.</td></tr>
                            ) : (
                                filteredBookings.map((b) => (
                                    <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-mono text-xs text-gray-500">{b.id.slice(0, 8)}...</td>
                                        <td className="p-4">
                                            <div className="font-bold">{b.users?.name || 'Unknown'}</div>
                                            <div className="text-xs text-gray-400">{b.users?.email}</div>
                                        </td>
                                        <td className="p-4 font-medium">{b.cars?.name}</td>
                                        <td className="p-4 text-sm text-gray-500">
                                            {new Date(b.start_date).toLocaleDateString()} - {new Date(b.end_date).toLocaleDateString()}
                                        </td>
                                        <td className="p-4">
                                            <div className="font-bold">₹{b.total_price}</div>
                                            <div className="text-xs text-gray-400 capitalize">{b.payment_method || 'N/A'}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold uppercase ${b.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                                }`}>
                                                {b.status === 'cancelled' ? <XCircle size={12} /> : <CheckCircle size={12} />}
                                                {b.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
