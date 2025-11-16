import React, { useState } from 'react';
import type { BuyRequest, SellListing, UserProfile } from '../types';
import { BuildingLibraryIcon, MapPinIcon, PhotoIcon, XMarkIcon, AcademicCapIcon, TrashIcon, MagnifyingGlassIcon } from './icons';

interface StartChatParams {
    listingId: string;
    bookName: string;
    otherParticipantName: string;
}

// --- Reusable Request Card Component ---
interface RequestCardProps {
    request: BuyRequest;
    onStartChat: (params: StartChatParams) => void;
    handleAuthAction: (action: () => void) => void;
    currentUser: UserProfile | null;
    style: React.CSSProperties;
    isAdmin: boolean;
    onDelete: (id: string) => void;
}
const RequestCard: React.FC<RequestCardProps> = ({ request, onStartChat, handleAuthAction, currentUser, style, isAdmin, onDelete }) => {
    const timeSince = (date: Date): string => {
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " years ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " months ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hours ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " minutes ago";
        return Math.floor(seconds) + " seconds ago";
    };

    const handleContact = () => {
        handleAuthAction(() => {
            onStartChat({
                listingId: request.id,
                bookName: request.bookName,
                otherParticipantName: request.name,
            });
        });
    };

    return (
        <div style={style} className="staggered-card bg-slate-800 rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-cyan-500/20 flex flex-col border border-slate-700/50 relative">
            {isAdmin && (
                <button
                    onClick={() => onDelete(request.id)}
                    className="absolute top-2 right-2 bg-red-600/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors z-10"
                    aria-label="Delete Request"
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
            )}
            <div className="p-6 flex flex-col flex-grow">
                <p className="text-sm text-slate-400 mb-2">{timeSince(request.timestamp)}</p>
                <h3 className="text-xl font-bold text-slate-100 mb-3 leading-tight">Wanted: {request.bookName}</h3>
                <p className="text-slate-300 mb-4 flex-grow">{request.demands}</p>
                 <div className="space-y-3 text-sm text-slate-300 pt-4 border-t border-slate-700">
                    <div className="flex items-center">
                        <img src={request.profilePicture} alt={request.name} className="w-8 h-8 rounded-full mr-3 object-cover"/>
                        <span className="font-semibold text-slate-200">{request.name}</span>
                    </div>
                    <div className="flex items-center"><BuildingLibraryIcon className="w-5 h-5 mr-3 text-cyan-400 flex-shrink-0" /><span>{request.college}</span></div>
                    <div className="flex items-center"><AcademicCapIcon className="w-5 h-5 mr-3 text-cyan-400 flex-shrink-0" /><span>{request.course}{request.year && `, ${request.year}`}</span></div>
                    {request.address && <div className="flex items-center"><MapPinIcon className="w-5 h-5 mr-3 text-cyan-400 flex-shrink-0" /><span>{request.address}</span></div>}
                </div>
            </div>
             {(!currentUser || currentUser.name !== request.name) && (
                <div className="bg-slate-800/50 p-4">
                     <button 
                        onClick={handleContact}
                        className="w-full bg-cyan-500 text-slate-900 font-bold py-3 px-4 rounded-lg hover:bg-cyan-400 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-cyan-500/30"
                    >
                        Contact Buyer
                     </button>
                 </div>
             )}
        </div>
    );
};


// --- Form for Creating Sell Listing ---
const CreateSellListingForm: React.FC<{
    onAddSellListing: (listing: Omit<SellListing, 'id' | 'timestamp' | 'name' | 'college' | 'course' | 'year' | 'profilePicture'>) => void;
    onClose: () => void;
}> = ({ onAddSellListing, onClose }) => {
    const [bookName, setBookName] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [address, setAddress] = useState('');
    const [description, setDescription] = useState('');
    const [bookImage, setBookImage] = useState<string | null>(null);
    const [error, setError] = useState('');
    const MAX_WORDS = 400;

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setBookImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookName || !whatsappNumber || !bookImage) {
            setError('Please fill in all mandatory fields and upload an image.');
            return;
        }
        onAddSellListing({ bookName, whatsappNumber, address, description, bookImage });
        onClose(); 
    };

    return (
        <form onSubmit={handleSubmit} className="bg-slate-800 p-6 sm:p-8 rounded-2xl space-y-6 max-h-[90vh] overflow-y-auto border border-slate-700">
            <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                <h2 className="text-2xl font-bold text-slate-100">Have a book to sell?</h2>
                 <button type="button" onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
                    <XMarkIcon className="w-6 h-6" />
                </button>
            </div>
            <p className="text-slate-400 -mt-2">List it here and connect with potential buyers on campus.</p>
            {error && <p className="bg-red-500/10 text-red-400 p-3 rounded-lg">{error}</p>}
            
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Book Name <span className="text-red-400">*</span></label>
                <input type="text" value={bookName} onChange={e => setBookName(e.target.value)} className="w-full bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">WhatsApp Number <span className="text-red-400">*</span></label>
                <input type="text" value={whatsappNumber} onChange={e => setWhatsappNumber(e.target.value)} className="w-full bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" />
                <p className="text-xs text-slate-500 mt-1">Your number will not be public.</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Address/Hostel</label>
                <input type="text" value={address} onChange={e => setAddress(e.target.value)} className="w-full bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white" />
            </div>
            <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Book Photo <span className="text-red-400">*</span></label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-600 border-dashed rounded-md bg-slate-700/50">
                    <div className="space-y-1 text-center">
                        {bookImage ? <img src={bookImage} alt="Book preview" className="mx-auto h-24 w-auto rounded-md" /> : <PhotoIcon className="mx-auto h-12 w-12 text-slate-500" />}
                        <div className="flex text-sm text-slate-400 justify-center">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-slate-800 rounded-md font-medium text-cyan-400 hover:text-cyan-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-slate-800 focus-within:ring-cyan-500 px-2">
                                <span>Upload a file</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange}/>
                            </label>
                            <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-slate-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} maxLength={MAX_WORDS*6} className="w-full bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white"></textarea>
                <p className="text-xs text-slate-500 mt-1 text-right">{description.split(/\s+/).filter(Boolean).length}/{MAX_WORDS} words</p>
            </div>
            
            <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-emerald-500 transition-all duration-200 text-lg shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/40">
                Publish Listing
            </button>
        </form>
    );
};

// --- Main Sell View Component ---
interface SellViewProps {
  buyRequests: BuyRequest[];
  onAddSellListing: (listing: Omit<SellListing, 'id' | 'timestamp' | 'name' | 'college' | 'course' | 'year' | 'profilePicture'>) => void;
  onStartChat: (params: StartChatParams) => void;
  currentUser: UserProfile | null;
  handleAuthAction: (action: () => void) => void;
  isAdmin: boolean;
  onDelete: (id: string) => void;
}
const SellView: React.FC<SellViewProps> = ({ buyRequests, onAddSellListing, onStartChat, currentUser, handleAuthAction, isAdmin, onDelete }) => {
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredRequests = buyRequests.filter(request => 
        request.bookName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {showForm && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex justify-center items-center p-4 transition-opacity animate-fadeIn" onClick={() => setShowForm(false)}>
                    <div className="relative w-full max-w-lg animate-modalSlideIn" onClick={e => e.stopPropagation()}>
                        <CreateSellListingForm onAddSellListing={onAddSellListing} onClose={() => setShowForm(false)} />
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="text-3xl font-bold text-slate-100">Active Book Requests</h2>
                 <button 
                    onClick={() => handleAuthAction(() => setShowForm(true))}
                    className="w-full sm:w-auto bg-emerald-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-emerald-500 transition-all duration-200 flex-shrink-0 shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/40"
                >
                    Sell your old book
                </button>
            </div>
            
            <div className="mb-8">
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="w-5 h-5 text-slate-400" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search for a book request..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>
            </div>

             {filteredRequests.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredRequests.map((request, index) => (
                        <RequestCard 
                            key={request.id} 
                            request={request} 
                            onStartChat={onStartChat} 
                            handleAuthAction={handleAuthAction}
                            currentUser={currentUser}
                            style={{ animationDelay: `${index * 100}ms` }}
                            isAdmin={isAdmin}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-slate-800 rounded-2xl shadow-md border border-slate-700">
                    <p className="text-slate-400 text-lg">
                        {searchTerm ? `No requests found for "${searchTerm}".` : "No one is looking for books right now."}
                    </p>
                    <p className="text-slate-400 mt-2">
                         {searchTerm ? "Try a different search." : "Check back later or list a book you want to sell!"}
                    </p>
                </div>
            )}
        </>
    );
};

export default SellView;