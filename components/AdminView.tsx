import React from 'react';
import { User, SellListing, BuyRequest } from '../types';
import { ShieldCheckIcon, TrashIcon } from './icons';

interface AdminViewProps {
    users: User[];
    sellListings: SellListing[];
    buyRequests: BuyRequest[];
    onDeleteUser: (id: string) => void;
    onDeleteSellListing: (id: string) => void;
    onDeleteBuyRequest: (id: string) => void;
}

const AdminView: React.FC<AdminViewProps> = ({
    users,
    sellListings,
    buyRequests,
    onDeleteUser,
    onDeleteSellListing,
    onDeleteBuyRequest,
}) => {
    return (
        <div className="space-y-12">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="text-3xl font-bold text-slate-100 flex items-center">
                    <ShieldCheckIcon className="w-8 h-8 mr-3 text-cyan-400" />
                    Admin Dashboard
                </h2>
            </div>

            {/* Users Section */}
            <section>
                <h3 className="text-2xl font-semibold text-slate-200 mb-4 border-b border-slate-700 pb-2">Users ({users.length})</h3>
                <div className="bg-slate-800/50 rounded-lg border border-slate-700 overflow-x-auto">
                    <table className="w-full min-w-[800px] text-sm text-left text-slate-300">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3">User</th>
                                <th scope="col" className="px-6 py-3">College</th>
                                <th scope="col" className="px-6 py-3">Contact</th>
                                <th scope="col" className="px-6 py-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium text-slate-100 whitespace-nowrap flex items-center">
                                        <img src={user.profile.profilePicture} alt={user.profile.name} className="w-10 h-10 rounded-full mr-4"/>
                                        <div>
                                            {user.profile.name}
                                            <div className="text-xs text-slate-400">{user.profile.course}{user.profile.year && `, ${user.profile.year}`}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{user.profile.college}</td>
                                    <td className="px-6 py-4">
                                        <div>WhatsApp: {user.profile.whatsappNumber}</div>
                                        {user.profile.email && <div>Email: {user.profile.email}</div>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => onDeleteUser(user.id)} className="font-medium text-red-500 hover:text-red-400 p-2 rounded-md hover:bg-red-500/10"><TrashIcon className="w-5 h-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Sell Listings Section */}
            <section>
                <h3 className="text-2xl font-semibold text-slate-200 mb-4 border-b border-slate-700 pb-2">Sell Listings ({sellListings.length})</h3>
                <div className="bg-slate-800/50 rounded-lg border border-slate-700 overflow-x-auto">
                    <table className="w-full min-w-[800px] text-sm text-left text-slate-300">
                         <thead className="text-xs text-slate-400 uppercase bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3">Book Name</th>
                                <th scope="col" className="px-6 py-3">Seller</th>
                                <th scope="col" className="px-6 py-3">Posted</th>
                                <th scope="col" className="px-6 py-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sellListings.map(listing => (
                                <tr key={listing.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium text-slate-100">{listing.bookName}</td>
                                    <td className="px-6 py-4">{listing.name}</td>
                                    <td className="px-6 py-4">{listing.timestamp.toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => onDeleteSellListing(listing.id)} className="font-medium text-red-500 hover:text-red-400 p-2 rounded-md hover:bg-red-500/10"><TrashIcon className="w-5 h-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

             {/* Buy Requests Section */}
            <section>
                <h3 className="text-2xl font-semibold text-slate-200 mb-4 border-b border-slate-700 pb-2">Buy Requests ({buyRequests.length})</h3>
                <div className="bg-slate-800/50 rounded-lg border border-slate-700 overflow-x-auto">
                   <table className="w-full min-w-[800px] text-sm text-left text-slate-300">
                         <thead className="text-xs text-slate-400 uppercase bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3">Book Name</th>
                                <th scope="col" className="px-6 py-3">Requester</th>
                                <th scope="col" className="px-6 py-3">Posted</th>
                                <th scope="col" className="px-6 py-3">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {buyRequests.map(request => (
                                <tr key={request.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                    <td className="px-6 py-4 font-medium text-slate-100">{request.bookName}</td>
                                    <td className="px-6 py-4">{request.name}</td>
                                    <td className="px-6 py-4">{request.timestamp.toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => onDeleteBuyRequest(request.id)} className="font-medium text-red-500 hover:text-red-400 p-2 rounded-md hover:bg-red-500/10"><TrashIcon className="w-5 h-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default AdminView;
