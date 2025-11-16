import React, { useState } from 'react';
import type { SellListing, BuyRequest, UserProfile } from '../types';
import { BuildingLibraryIcon, MapPinIcon, BookOpenIcon, XMarkIcon, AcademicCapIcon, TrashIcon, MagnifyingGlassIcon } from './icons';

interface StartChatParams {
    listingId: string;
    bookName: string;
    otherParticipantName: string;
}

// --- Reusable Listing Card Component ---
interface ListingCardProps {
    listing: SellListing;
    onStartChat: (params: StartChatParams) => void;
    handleAuthAction: (action: () => void) => void;
    currentUser: UserProfile | null;
    style: React.CSSProperties;
    isAdmin: boolean;
    onDelete: (id: string) => void;
}
const ListingCard: React.FC<ListingCardProps> = ({ listing, onStartChat, handleAuthAction, currentUser, style, isAdmin, onDelete }) => {
    const handleContact = () => {
        handleAuthAction(() => {
            onStartChat({
                listingId: listing.id,
                bookName: listing.bookName,
                otherParticipantName: listing.name,
            });
        });
    };

    return (
        <div style={style} className="staggered-card bg-slate-800 rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-cyan-500/20 flex flex-col border border-slate-700/50 relative">
             {isAdmin && (
                <button
                    onClick={() => onDelete(listing.id)}
                    className="absolute top-2 right-2 bg-red-600/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors z-20"
                    aria-label="Delete Listing"
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
            )}
            <div className="aspect-w-4 aspect-h-5 relative">
                <img src={listing.bookImage} alt={listing.bookName} className="object-cover w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-800 via-slate-800/60 to-transparent"></div>
            </div>
            <div className="p-6 flex flex-col flex-grow">
                 <h3 className="text-xl font-bold text-slate-100 mb-2 leading-tight">{listing.bookName}</h3>
                <p className="text-sm text-slate-400 mb-4 flex-grow">{listing.description}</p>
                
                 <div className="space-y-3 text-sm text-slate-300 pt-4 border-t border-slate-700">
                    <div className="flex items-center">
                        <img src={listing.profilePicture} alt={listing.name} className="w-8 h-8 rounded-full mr-3 object-cover"/>
                        <span className="font-semibold text-slate-200">{listing.name}</span>
                    </div>
                    <div className="flex items-center"><BuildingLibraryIcon className="w-5 h-5 mr-3 text-cyan-400 flex-shrink-0" /><span>{listing.college}</span></div>
                    <div className="flex items-center"><AcademicCapIcon className="w-5 h-5 mr-3 text-cyan-400 flex-shrink-0" /><span>{listing.course}{listing.year && `, ${listing.year}`}</span></div>
                </div>
            </div>
             {(!currentUser || currentUser.name !== listing.name) && (
                <div className="bg-slate-800/50 p-4 mt-auto">
                     <button 
                        onClick={handleContact}
                        className="w-full bg-cyan-500 text-slate-900 font-bold py-3 px-4 rounded-lg hover:bg-cyan-400 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-cyan-500/30"
                    >
                        Contact Seller
                     </button>
                 </div>
             )}
        </div>
    );
};

// --- Form for Creating Buy Request ---
const CreateBuyRequestForm: React.FC<{
    onAddBuyRequest: (request: Omit<BuyRequest, 'id' | 'timestamp' | 'name' | 'college' | 'course' | 'year' | 'profilePicture'>) => void;
    onClose: () => void;
}> = ({ onAddBuyRequest, onClose }) => {
    const [bookName, setBookName] = useState('');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [address, setAddress] = useState('');
    const [demands, setDemands] = useState('');
    const [error, setError] = useState('');
    const MAX_WORDS = 400;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookName || !whatsappNumber) {
            setError('Please fill in all mandatory fields.');
            return;
        }
        onAddBuyRequest({ bookName, whatsappNumber, address, demands });
        onClose(); 
    };

    return (
        <form onSubmit={handleSubmit} className="bg-slate-800 p-6 sm:p-8 rounded-2xl space-y-6 max-h-[90vh] overflow-y-auto border border-slate-700">
            <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                <h2 className="text-2xl font-bold text-slate-100">Need a book?</h2>
                 <button type="button" onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
                    <XMarkIcon className="w-6 h-6" />
                </button>
            </div>
            <p className="text-slate-400 -mt-2">Post a request and sellers on campus will find you.</p>
            {error && <p className="bg-red-500/10 text-red-400 p-3 rounded-lg">{error}</p>}
            
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Required Book Name <span className="text-red-400">*</span></label>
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
                <label className="block text-sm font-medium text-slate-300 mb-1">Specific Demands</label>
                <textarea value={demands} onChange={e => setDemands(e.target.value)} rows={4} maxLength={MAX_WORDS*6} className="w-full bg-slate-700 border-slate-600 rounded-lg shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white"></textarea>
                <p className="text-xs text-slate-500 mt-1 text-right">{demands.split(/\s+/).filter(Boolean).length}/{MAX_WORDS} words</p>
            </div>
            
            <button type="submit" className="w-full bg-cyan-500 text-slate-900 font-bold py-3 px-4 rounded-lg hover:bg-cyan-400 transition-all duration-200 text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40">
                Publish Request
            </button>
        </form>
    );
};

// --- Main Buy View Component ---
interface BuyViewProps {
  sellListings: SellListing[];
  onAddBuyRequest: (request: Omit<BuyRequest, 'id' | 'timestamp' | 'name' | 'college' | 'course' | 'year' | 'profilePicture'>) => void;
  onStartChat: (params: StartChatParams) => void;
  currentUser: UserProfile | null;
  handleAuthAction: (action: () => void) => void;
  isAdmin: boolean;
  onDelete: (id: string) => void;
}
const BuyView: React.FC<BuyViewProps> = ({ sellListings, onAddBuyRequest, onStartChat, currentUser, handleAuthAction, isAdmin, onDelete }) => {
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredListings = sellListings.filter(listing => 
        listing.bookName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {showForm && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex justify-center items-center p-4 transition-opacity animate-fadeIn" onClick={() => setShowForm(false)}>
                    <div className="relative w-full max-w-lg animate-modalSlideIn" onClick={e => e.stopPropagation()}>
                        <CreateBuyRequestForm onAddBuyRequest={onAddBuyRequest} onClose={() => setShowForm(false)} />
                    </div>
                </div>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="text-3xl font-bold text-slate-100">Books for Sale</h2>
                 <button 
                    onClick={() => handleAuthAction(() => setShowForm(true))}
                    className="w-full sm:w-auto bg-cyan-500 text-slate-900 font-bold py-3 px-6 rounded-lg hover:bg-cyan-400 transition-all duration-200 flex-shrink-0 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40"
                >
                    Request a book
                </button>
            </div>

            <div className="mb-8">
                <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="w-5 h-5 text-slate-400" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search for a book by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-cyan-500 focus:border-cyan-500"
                    />
                </div>
            </div>

             {filteredListings.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredListings.map((listing, index) => (
                        <ListingCard 
                            key={listing.id} 
                            listing={listing} 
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
                        {searchTerm ? `No books found for "${searchTerm}".` : "No books are listed for sale right now."}
                    </p>
                    <p className="text-slate-400 mt-2">
                        {searchTerm ? "Try a different search." : "Why not request a book you need?"}
                    </p>
                </div>
            )}
        </>
    );
};

export default BuyView;
