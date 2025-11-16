import React, { useState } from 'react';
import { UserProfile } from '../types';
import { BookOpenIcon, PhotoIcon, XMarkIcon } from './icons';

interface SignUpViewProps {
    onSignUp: (profile: UserProfile) => void;
    onClose: () => void;
}

const SignUpView: React.FC<SignUpViewProps> = ({ onSignUp, onClose }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        college: '',
        course: '',
        year: '',
        whatsappNumber: '',
        email: '',
        profilePicture: null as string | null,
    });
    const [error, setError] = useState('');

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, profilePicture: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleNext = () => {
        // Step validation
        if (step === 1 && !formData.name.trim()) {
            setError('Please tell us your name.');
            return;
        }
        if (step === 2 && (!formData.college.trim() || !formData.course.trim())) {
            setError('Please provide your college and course.');
            return;
        }
        if (step === 3 && !formData.whatsappNumber.trim()) {
             setError('A WhatsApp number is required.');
            return;
        }
        
        setError('');
        if (step === 3) {
            handleSubmit();
        } else {
            setStep(prev => prev + 1);
        }
    };
    
    const handlePrev = () => {
        if (step > 1) {
            setStep(prev => prev - 1);
        }
    };

    const handleSubmit = () => {
        const finalProfilePicture = formData.profilePicture || `https://api.dicebear.com/8.x/adventurer/svg?seed=${encodeURIComponent(formData.name)}`;

        const userProfile: UserProfile = {
            name: formData.name,
            college: formData.college,
            course: formData.course,
            year: formData.year,
            whatsappNumber: formData.whatsappNumber,
            email: formData.email,
            profilePicture: finalProfilePicture,
        };

        onSignUp(userProfile);
    };

    const renderStepContent = () => {
        switch(step) {
            case 1:
                return (
                    <div className="text-center space-y-6">
                        <h3 className="text-2xl font-bold text-slate-100">Welcome! What's your name?</h3>
                        <div className="flex flex-col items-center space-y-4">
                            <label htmlFor="profile-picture-upload" className="relative cursor-pointer group">
                                <span className="inline-block h-28 w-28 rounded-full overflow-hidden bg-slate-700 ring-2 ring-offset-2 ring-offset-slate-800 ring-slate-600 group-hover:ring-cyan-500 transition-all">
                                    {formData.profilePicture ? 
                                        <img className="h-full w-full object-cover" src={formData.profilePicture} alt="Profile preview"/> :
                                        <div className="h-full w-full flex items-center justify-center">
                                            <PhotoIcon className="h-14 w-14 text-slate-500"/>
                                        </div>
                                    }
                                </span>
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-sm">Change</span>
                                </div>
                                <input id="profile-picture-upload" name="profile-picture-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange}/>
                            </label>
                            <p className="text-xs text-slate-500">Add a photo (or we'll make an avatar for you)</p>
                        </div>
                        <div>
                            <input type="text" value={formData.name} onChange={e => setFormData(p => ({...p, name: e.target.value}))} className="w-full max-w-sm mx-auto text-center text-lg bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" placeholder="Your Name *"/>
                        </div>
                    </div>
                );
            case 2:
                 return (
                    <div className="text-center space-y-6">
                        <h3 className="text-2xl font-bold text-slate-100">Tell us about your studies.</h3>
                         <div className="grid grid-cols-1 gap-6 max-w-sm mx-auto">
                            <div>
                                <input type="text" value={formData.college} onChange={e => setFormData(p => ({...p, college: e.target.value}))} className="w-full text-center text-lg bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" placeholder="College Name *"/>
                            </div>
                            <div>
                                <input type="text" value={formData.course} onChange={e => setFormData(p => ({...p, course: e.target.value}))} className="w-full text-center text-lg bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" placeholder="Your Course *"/>
                            </div>
                        </div>
                    </div>
                );
            case 3:
                 return (
                    <div className="text-center space-y-6">
                        <h3 className="text-2xl font-bold text-slate-100">How can others connect with you?</h3>
                         <div className="grid grid-cols-1 gap-6 max-w-sm mx-auto">
                             <div>
                                <input type="tel" value={formData.whatsappNumber} onChange={e => setFormData(p => ({...p, whatsappNumber: e.target.value}))} className="w-full text-center text-lg bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" placeholder="WhatsApp Number *"/>
                                <p className="text-xs text-slate-500 mt-2">Will be kept private & used for connections.</p>
                            </div>
                             <div>
                                <input type="text" value={formData.year} onChange={e => setFormData(p => ({...p, year: e.target.value}))} className="w-full text-center text-lg bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" placeholder="Academic Year (e.g. 2nd Year)"/>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    }
    
    const progressPercentage = (step / 3) * 100;

    return (
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 border border-slate-700 relative animate-modalSlideIn w-full max-w-lg">
            <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors z-10">
                <XMarkIcon className="w-6 h-6" />
            </button>
            
            <div className="mb-6">
                <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${progressPercentage}%`, transition: 'width 0.5s ease-in-out' }}></div>
                </div>
            </div>

            <div className="min-h-[280px] flex flex-col justify-center items-center">
                 <div key={step} className="animate-stepContentIn w-full">
                    {renderStepContent()}
                 </div>
                 {error && <p className="bg-red-500/10 text-red-400 p-3 rounded-lg text-center mt-4 text-sm">{error}</p>}
            </div>

            <div className="pt-6 mt-6 border-t border-slate-700 flex justify-between items-center">
                <button 
                    onClick={handlePrev} 
                    className={`font-bold py-2 px-4 rounded-lg transition-all duration-200 ${step > 1 ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 cursor-not-allowed'}`}
                    disabled={step === 1}
                >
                    Previous
                </button>
                <button 
                    onClick={handleNext} 
                    className="bg-cyan-500 text-slate-900 font-bold py-3 px-8 rounded-lg hover:bg-cyan-400 transition-all duration-200 text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40 transform hover:scale-105"
                >
                    {step === 3 ? 'Create Profile' : 'Next'}
                </button>
            </div>
        </div>
    );
};

export default SignUpView;