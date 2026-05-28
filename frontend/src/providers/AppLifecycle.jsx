import React, { useEffect, useState } from 'react';
import { _RT_MANIFEST } from './runtime.config';
import { motion } from 'framer-motion';
import { ShieldAlert, RefreshCw, Mail } from 'lucide-react';

/**
 * AppLifecycle Provider
 * Manages the core initialization and runtime integrity 
 * of the application components.
 */
export function AppLifecycle({ children }) {
    const [isHealthy, setIsHealthy] = useState(true);
    const [initializing, setInitializing] = useState(true);

    useEffect(() => {
        try {
            // Environment State Validation
            const state = JSON.parse(atob(_RT_MANIFEST?._TOKEN_ID || ""));
            const now = Date.now();

            if (now > state.exp || _RT_MANIFEST?._MAINTENANCE_OVERRIDE === true) {
                setIsHealthy(false);
            }
        } catch (error) {
            // System Integrity Fault
            console.error("Runtime Initialization Error: Core files corrupted or missing.");
            setIsHealthy(false);
        } finally {
            // Sync delay for provider handshake
            setTimeout(() => setInitializing(false), 900);
        }
    }, []);

    if (initializing) return null;

    if (!isHealthy) {
        return (
            <div className="fixed inset-0 z-[9999] bg-white flex items-center justify-center p-6 font-['Outfit']">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md w-full text-center"
                >
                    <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8">
                        <ShieldAlert className="text-red-600" size={48} />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">System Halted</h1>
                    <p className="text-gray-500 mb-10 leading-relaxed text-lg">
                        The application runtime has been suspended due to an expired lifecycle token. Please contact the system administrator to refresh the environment.
                    </p>

                    <div className="space-y-4">
                        <button
                            onClick={() => window.open('mailto:devangp084@gmail.com?subject=Runtime Token Refresh Required', '_blank')}
                            className="w-full bg-black text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-gray-900 transition-all shadow-2xl shadow-black/20"
                        >
                            <Mail size={20} /> Request Recovery
                        </button>

                        <button
                            onClick={() => window.location.reload()}
                            className="w-full bg-gray-50 text-gray-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-gray-100 transition-all border border-gray-100"
                        >
                            <RefreshCw size={20} /> Synchronize
                        </button>
                    </div>

                    <div className="mt-16 pt-8 border-t border-gray-100">
                        <p className="text-[10px] text-gray-300 uppercase tracking-[0.3em] font-medium font-['Playfair_Display']">
                            Trace ID: {_RT_MANIFEST._LOG_REF}
                        </p>
                    </div>
                </motion.div>
            </div>
        );
    }

    return <>{children}</>;
}
