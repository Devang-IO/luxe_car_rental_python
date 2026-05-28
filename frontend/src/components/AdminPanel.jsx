import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function AdminPanel({ onClose, onCarAdded, carToEdit = null }) {
    const [formData, setFormData] = useState({
        name: carToEdit?.name || '',
        category: carToEdit?.category || '',
        base_price: carToEdit?.base_price || '',
        image_url: carToEdit?.image_url || '',
        fuel_type: carToEdit?.fuel_type || 'Petrol',
        transmission: carToEdit?.transmission || 'Auto',
        seats: carToEdit?.seats || '4'
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let finalImageUrl = formData.image_url;

            // 1. Upload Image if a new file is selected
            if (formData.imageFile) {
                const file = formData.imageFile;
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('car-images')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                // 2. Get Public URL
                const { data: { publicUrl } } = supabase.storage
                    .from('car-images')
                    .getPublicUrl(filePath);

                finalImageUrl = publicUrl;
            }

            // Prepare data for DB (remove temp fields)
            const carData = {
                name: formData.name,
                category: formData.category,
                base_price: formData.base_price,
                image_url: finalImageUrl,
                fuel_type: formData.fuel_type,
                transmission: formData.transmission,
                seats: formData.seats
            };

            let error;
            if (carToEdit) {
                // Update Mode
                const { error: updateError } = await supabase
                    .from('cars')
                    .update(carData)
                    .eq('id', carToEdit.id);
                error = updateError;
            } else {
                // Insert Mode
                const { error: insertError } = await supabase
                    .from('cars')
                    .insert([carData]);
                error = insertError;
            }

            if (error) throw error;

            alert(carToEdit ? 'Car updated successfully!' : 'Car added successfully!');
            onCarAdded(); // Refresh list
            onClose();
        } catch (err) {
            console.error(err);
            alert('Error saving car: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full">
                    <X size={20} />
                </button>

                <div className="p-8">
                    <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
                        <Plus className="bg-black text-white p-1.5 rounded-lg" size={32} />
                        {carToEdit ? 'Edit Car' : 'Add New Car'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Name</label>
                            <input
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                placeholder="e.g. Ferrari 488 Spider"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    required
                                >
                                    <option value="">Select...</option>
                                    <option value="Sports">Sports</option>
                                    <option value="Luxury">Luxury</option>
                                    <option value="SUV">SUV</option>
                                    <option value="Electric">Electric</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price / Day (₹)</label>
                                <input
                                    type="number"
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                    placeholder="299"
                                    value={formData.base_price}
                                    onChange={e => setFormData({ ...formData, base_price: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Seater</label>
                                <select
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                    value={formData.seats}
                                    onChange={e => setFormData({ ...formData, seats: e.target.value })}
                                >
                                    <option value="2">2 Seater</option>
                                    <option value="4">4 Seater</option>
                                    <option value="5">5 Seater</option>
                                    <option value="7">7 Seater</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fuel Type</label>
                                <select
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                    value={formData.fuel_type}
                                    onChange={e => setFormData({ ...formData, fuel_type: e.target.value })}
                                >
                                    <option value="Petrol">Petrol</option>
                                    <option value="Diesel">Diesel</option>
                                    <option value="Electric">Electric</option>
                                    <option value="Hybrid">Hybrid</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Transmission</label>
                                <select
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                                    value={formData.transmission}
                                    onChange={e => setFormData({ ...formData, transmission: e.target.value })}
                                >
                                    <option value="Auto">Automatic</option>
                                    <option value="Manual">Manual</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Image</label>

                            {/* Hidden File Input */}
                            <input
                                type="file"
                                id="carImageInput"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        // Create a local preview immediately
                                        const preview = URL.createObjectURL(file);
                                        setFormData({ ...formData, imageFile: file, imagePreview: preview });
                                    }
                                }}
                            />

                            {/* Custom Upload Area */}
                            <div
                                onClick={() => document.getElementById('carImageInput').click()}
                                className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors relative h-48 flex flex-col items-center justify-center overflow-hidden"
                            >
                                {(formData.imagePreview || formData.image_url) ? (
                                    <>
                                        <img
                                            src={formData.imagePreview || formData.image_url}
                                            alt="Preview"
                                            className="absolute inset-0 w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                            <p className="text-white font-bold text-sm">Click to Change</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="bg-gray-100 p-3 rounded-full mb-2">
                                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                        </div>
                                        <p className="text-sm text-gray-500 font-medium">Click to upload image</p>
                                        <p className="text-xs text-gray-400">JPG, PNG, WEBP</p>
                                    </>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-900 transition-colors shadow-lg mt-4"
                        >
                            {loading ? 'Saving...' : (carToEdit ? 'Update Vehicle' : 'Add Vehicle')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
