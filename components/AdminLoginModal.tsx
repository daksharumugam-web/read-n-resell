import React, { useState } from 'react';
import { XMarkIcon, ShieldCheckIcon } from './icons';

interface AdminLoginModalProps {
    onLogin: () => void;
    onClose: () => void;
}

const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onLogin, onClose }) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const correctPassword = 'HITT@8888';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === correctPassword) {
            onLogin();
        } else {
            setError('O BHOOTNI KE ....... OKAAT ME 🤡 🤡');
        }
    };

    return (
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700 relative animate-modalSlideIn">
            <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors z-10">
                <XMarkIcon className="w-6 h-6" />
            </button>
            <div className="flex flex-col items-center justify-center space-y-3 mb-6">
                <ShieldCheckIcon className="w-12 h-12 text-cyan-400" />
                <h2 className="text-2xl font-bold text-slate-100">Admin Access</h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && <p className="bg-red-500/10 text-red-400 p-3 rounded-lg text-center text-sm">{error}</p>}
                
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)} 
                        className="w-full bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" 
                        autoFocus
                    />
                </div>
                
                <button type="submit" className="w-full bg-cyan-500 text-slate-900 font-bold py-3 px-4 rounded-lg hover:bg-cyan-400 transition-all duration-200 text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40">
                    Unlock Panel
                </button>
            </form>
        </div>
    );
};

export default AdminLoginModal;