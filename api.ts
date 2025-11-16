import type { SellListing, BuyRequest, ChatThread, User, UserProfile } from './types';
import { firebaseConfig } from './firebaseConfig';

// --- Firebase Initialization ---
// The global firebase object is available from the script added to index.html
declare const firebase: any;

const app = firebase.initializeApp(firebaseConfig);
const db = firebase.database();

const FAKE_LATENCY = 200;
const simulateLatency = <T>(data: T): Promise<T> => new Promise(resolve => setTimeout(() => resolve(data), FAKE_LATENCY));

// --- Helper function to convert Firebase object to array and sort ---
const firebaseObjectToArray = (snapshot: any, sortKey = 'timestamp') => {
    if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data)
            .map((item: any) => ({
                ...item,
                // Re-hydrate dates from ISO strings
                timestamp: item.timestamp ? new Date(item.timestamp) : undefined,
                messages: item.messages?.map((msg: any) => ({ ...msg, timestamp: new Date(msg.timestamp) }))
            }))
            .sort((a: any, b: any) => (b[sortKey] || 0) - (a[sortKey] || 0)); // Newest first
    }
    return [];
};


// --- API Functions ---

// Sell Listings
export const getSellListings = async (): Promise<SellListing[]> => {
    const snapshot = await db.ref('sellListings').get();
    return firebaseObjectToArray(snapshot);
};

export const addSellListingApi = async (newListing: SellListing): Promise<SellListing> => {
    const listingWithIsoDate = { ...newListing, timestamp: newListing.timestamp.toISOString() };
    await db.ref(`sellListings/${newListing.id}`).set(listingWithIsoDate);
    return newListing;
};

export const deleteSellListingApi = async (id: string): Promise<string> => {
    await db.ref(`sellListings/${id}`).remove();
    return id;
};

// Buy Requests
export const getBuyRequests = async (): Promise<BuyRequest[]> => {
    const snapshot = await db.ref('buyRequests').get();
    return firebaseObjectToArray(snapshot);
};

export const addBuyRequestApi = async (newRequest: BuyRequest): Promise<BuyRequest> => {
    const requestWithIsoDate = { ...newRequest, timestamp: newRequest.timestamp.toISOString() };
    await db.ref(`buyRequests/${newRequest.id}`).set(requestWithIsoDate);
    return newRequest;
};

export const deleteBuyRequestApi = async (id: string): Promise<string> => {
    await db.ref(`buyRequests/${id}`).remove();
    return id;
};

// Users
export const getUsers = async (): Promise<User[]> => {
    const snapshot = await db.ref('users').get();
    return firebaseObjectToArray(snapshot, 'id'); // Sort by id or another key if needed
};

export const addUserApi = async (newUser: User): Promise<User> => {
    await db.ref(`users/${newUser.id}`).set(newUser);
    return newUser;
};

export const deleteUserApi = async (id: string): Promise<string> => {
    const userSnapshot = await db.ref(`users/${id}`).get();
    if (!userSnapshot.exists()) return id;
    
    const userToDelete = userSnapshot.val() as User;
    const userName = userToDelete.profile.name;

    // Delete the user
    await db.ref(`users/${id}`).remove();

    // Cascade delete user's content
    const sellListingsSnapshot = await db.ref('sellListings').orderByChild('name').equalTo(userName).get();
    if(sellListingsSnapshot.exists()) {
        const updates: { [key: string]: null } = {};
        sellListingsSnapshot.forEach((child: any) => {
            updates[child.key] = null;
        });
        await db.ref('sellListings').update(updates);
    }
    
    const buyRequestsSnapshot = await db.ref('buyRequests').orderByChild('name').equalTo(userName).get();
     if(buyRequestsSnapshot.exists()) {
        const updates: { [key: string]: null } = {};
        buyRequestsSnapshot.forEach((child: any) => {
            updates[child.key] = null;
        });
        await db.ref('buyRequests').update(updates);
    }

    return id;
};

// --- Local Session Management (localStorage is fine for this) ---
export const getCurrentUser = async (): Promise<UserProfile | null> => {
    const userJson = localStorage.getItem('currentUser');
    return simulateLatency(userJson ? JSON.parse(userJson) : null);
};

export const saveCurrentUser = async (user: UserProfile | null): Promise<UserProfile | null> => {
    localStorage.setItem('currentUser', JSON.stringify(user));
    return simulateLatency(user);
};

export const getIsAdmin = async (): Promise<boolean> => {
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    return simulateLatency(isAdmin);
};

export const saveIsAdmin = async (isAdmin: boolean): Promise<boolean> => {
    localStorage.setItem('isAdmin', String(isAdmin));
    return simulateLatency(isAdmin);
};

// Chats
export const getChats = async (): Promise<ChatThread[]> => {
    const snapshot = await db.ref('chats').get();
    return firebaseObjectToArray(snapshot, 'id');
};

export const updateChatApi = async (chatToUpdate: ChatThread): Promise<ChatThread> => {
    // Convert all message dates to ISO strings for Firebase
    const serializableChat = {
        ...chatToUpdate,
        messages: chatToUpdate.messages.map(msg => ({
            ...msg,
            timestamp: msg.timestamp.toISOString()
        }))
    };
    await db.ref(`chats/${chatToUpdate.id}`).set(serializableChat);
    return chatToUpdate;
};