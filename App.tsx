
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { UserProfile, BuyRequest, SellListing, ChatThread, ChatMessage, User } from './types';
import * as api from './api';
import BuyView from './components/BuyView';
import SellView from './components/SellView';
import ChatsView from './components/ChatsView';
import SignUpView from './components/SignUpView';
import AdminLoginModal from './components/AdminLoginModal';
import AdminView from './components/AdminView';
import { BookOpenIcon, ChatBubbleLeftRightIcon, ShoppingBagIcon, TagIcon, UserPlusIcon, Cog6ToothIcon, ShieldCheckIcon } from './components/icons';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeView, setActiveView] = useState<'buy' | 'sell' | 'chats' | 'admin'>('buy');
  const [sellListings, setSellListings] = useState<SellListing[]>([]);
  const [buyRequests, setBuyRequests] = useState<BuyRequest[]>([]);
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [viewKey, setViewKey] = useState(0);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [postAuthAction, setPostAuthAction] = useState<(() => void) | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // --- Data Loading Effect ---
  useEffect(() => {
    const loadAppData = async () => {
        setIsLoading(true);
        try {
            const [user, listings, requests, chatData, usersData, adminStatus] = await Promise.all([
                api.getCurrentUser(),
                api.getSellListings(),
                api.getBuyRequests(),
                api.getChats(),
                api.getUsers(),
                api.getIsAdmin(),
            ]);
            setCurrentUser(user);
            setSellListings(listings);
            setBuyRequests(requests);
            setChats(chatData);
            setUsers(usersData);
            setIsAdmin(adminStatus);
        } catch (error) {
            console.error("Failed to load app data", error);
            setNotification("Error: Could not load data.");
        } finally {
            setIsLoading(false);
        }
    };
    loadAppData();
  }, []);

  useEffect(() => {
    setViewKey(prevKey => prevKey + 1);
  }, [activeView]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleAuthAction = (action: () => void) => {
    if (currentUser) {
      action();
    } else {
      setPostAuthAction(() => action);
      setShowSignUpModal(true);
    }
  };

  const handleSignUp = async (profile: UserProfile) => {
    const newUser: User = { id: `user_${Date.now()}`, profile };
    await api.addUserApi(newUser);
    setUsers(prev => [newUser, ...prev]);
    
    await api.saveCurrentUser(profile);
    setCurrentUser(profile);
    
    setShowSignUpModal(false);
    if (postAuthAction) {
      postAuthAction();
      setPostAuthAction(null);
    }
  };

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const sendAutomatedMessage = async ({ recipientName, listingId, bookName, initialMessage }: { recipientName: string; listingId: string; bookName: string; initialMessage: string; }) => {
      if (!currentUser) return;
      const currentUserName = currentUser.name;
      const potentialChatId1 = `${listingId}-${recipientName}-${currentUserName}`;
      const potentialChatId2 = `${listingId}-${currentUserName}-${recipientName}`;
      
      const existingChatIndex = chats.findIndex(c => c.id === potentialChatId1 || c.id === potentialChatId2);

      const newMessage: ChatMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          senderName: currentUserName,
          text: initialMessage,
          timestamp: new Date(),
          read: false,
      };

      if (existingChatIndex > -1) {
          const chatToUpdate = chats[existingChatIndex];
          const updatedChat = { 
              ...chatToUpdate, 
              messages: [...chatToUpdate.messages, newMessage] 
          };
          await api.updateChatApi(updatedChat);
          setChats(prev => prev.map(c => c.id === updatedChat.id ? updatedChat : c));
      } else {
          const newChat: ChatThread = {
              id: potentialChatId1,
              listingId,
              bookName,
              participantNames: [recipientName, currentUserName],
              messages: [newMessage],
          };
          await api.updateChatApi(newChat);
          setChats(prev => [newChat, ...prev]);
      }
  };

  const findMatchesAndNotify = async (newListing: SellListing) => {
      if (!currentUser) return;

      const potentialBuyers = buyRequests.filter(req => req.name !== newListing.name);
      if (potentialBuyers.length === 0) return;

      try {
          const matchChecks = potentialBuyers.map(async (request) => {
              const prompt = `Is the book "${newListing.bookName}" relevant to a request for the book "${request.bookName}"? The match should be for the same book, potentially different editions. Answer with only "yes" or "no".`;
              const response = await ai.models.generateContent({
                  model: 'gemini-2.5-flash',
                  contents: prompt,
              });
              const isMatch = response.text.toLowerCase().includes('yes');
              return isMatch ? request : null;
          });

          const matchedRequests = (await Promise.all(matchChecks)).filter((r): r is BuyRequest => r !== null);

          if (matchedRequests.length > 0) {
              for (const request of matchedRequests) {
                  await sendAutomatedMessage({
                      recipientName: request.name,
                      listingId: newListing.id,
                      bookName: newListing.bookName,
                      initialMessage: `Hi ${request.name}, I just listed a copy of "${newListing.bookName}" which might match your request. Let me know if you're interested!`
                  });
              }
              setNotification(`We've notified ${matchedRequests.length} potential buyer${matchedRequests.length > 1 ? 's' : ''}!`);
          }
      } catch (error) {
          console.error("Error finding matches with Gemini:", error);
          setNotification("Couldn't check for matches at this time.");
      }
  };

  const addSellListing = async (listing: Omit<SellListing, 'id' | 'timestamp' | 'name' | 'college' | 'course' | 'year' | 'profilePicture'>) => {
    if (!currentUser) return;
    const newListing: SellListing = {
      ...listing,
      id: `sl_${Date.now()}`,
      timestamp: new Date(),
      name: currentUser.name,
      college: currentUser.college,
      course: currentUser.course,
      year: currentUser.year,
      profilePicture: currentUser.profilePicture,
    };
    await api.addSellListingApi(newListing);
    setSellListings(prev => [newListing, ...prev]);
    await findMatchesAndNotify(newListing);
  };

  const addBuyRequest = async (request: Omit<BuyRequest, 'id' | 'timestamp' | 'name' | 'college' | 'course' | 'year' | 'profilePicture'>) => {
    if (!currentUser) return;
    const newRequest: BuyRequest = {
      ...request,
      id: `br_${Date.now()}`,
      timestamp: new Date(),
      name: currentUser.name,
      college: currentUser.college,
      course: currentUser.course,
      year: currentUser.year,
      profilePicture: currentUser.profilePicture,
    };
    await api.addBuyRequestApi(newRequest);
    setBuyRequests(prev => [newRequest, ...prev]);
  };
  
  const handleStartChat = async ({ listingId, bookName, otherParticipantName }: { listingId: string; bookName: string; otherParticipantName: string; }) => {
    if (!currentUser) return;
    const currentUserName = currentUser.name;
    const potentialChatId1 = `${listingId}-${otherParticipantName}-${currentUserName}`;
    const potentialChatId2 = `${listingId}-${currentUserName}-${otherParticipantName}`;
    
    let chat = chats.find(c => c.id === potentialChatId1 || c.id === potentialChatId2);

    if (!chat) {
        const newChat: ChatThread = {
            id: potentialChatId1,
            listingId,
            bookName,
            participantNames: [otherParticipantName, currentUserName],
            messages: [],
        };
        await api.updateChatApi(newChat);
        setChats(prev => [newChat, ...prev]);
        chat = newChat;
    }
    
    setSelectedChatId(chat.id);
    setActiveView('chats');
  };
  
  const handleSendMessage = async (chatId: string, text: string) => {
    if (!currentUser) return;
    const chatToUpdate = chats.find(c => c.id === chatId);
    if (!chatToUpdate) return;

    const newMessage: ChatMessage = {
        id: `msg_${Date.now()}`,
        senderName: currentUser.name,
        text,
        timestamp: new Date(),
        read: false,
    };
    const replyMessage: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        senderName: chatToUpdate.participantNames.find(name => name !== currentUser.name)!,
        text: `Thanks for your message! I'll get back to you soon about "${chatToUpdate.bookName}".`,
        timestamp: new Date(Date.now() + 2000),
        read: false,
    };

    const updatedChat = { ...chatToUpdate, messages: [...chatToUpdate.messages, newMessage, replyMessage] };

    await api.updateChatApi(updatedChat);
    setChats(prevChats => prevChats.map(c => (c.id === chatId ? updatedChat : c)));
  };

  const handleMarkAsRead = async (chatId: string) => {
    if (!currentUser) return;
    const chatToUpdate = chats.find(c => c.id === chatId);
    if (!chatToUpdate) return;
    
    let wasUpdated = false;
    const updatedMessages = chatToUpdate.messages.map(msg => {
        if (msg.senderName !== currentUser.name && !msg.read) {
            wasUpdated = true;
            return { ...msg, read: true };
        }
        return msg;
    });

    if (wasUpdated) {
        const updatedChat = { ...chatToUpdate, messages: updatedMessages };
        await api.updateChatApi(updatedChat);
        setChats(prevChats => prevChats.map(c => (c.id === chatId ? updatedChat : c)));
    }
  };

  // --- Admin Functions ---
  const handleAdminLogin = async () => {
    await api.saveIsAdmin(true);
    setIsAdmin(true);
    setShowAdminLoginModal(false);
    setActiveView('admin');
  };

  const handleDeleteSellListing = async (id: string) => {
    await api.deleteSellListingApi(id);
    setSellListings(prev => prev.filter(item => item.id !== id));
  };
  const handleDeleteBuyRequest = async (id: string) => {
    await api.deleteBuyRequestApi(id);
    setBuyRequests(prev => prev.filter(item => item.id !== id));
  };
  const handleDeleteUser = async (id: string) => {
    const userToDelete = users.find(u => u.id === id);
    if(!userToDelete) return;

    await api.deleteUserApi(id);
    // Update state based on deletion
    setUsers(prev => prev.filter(item => item.id !== id));
    setSellListings(prev => prev.filter(item => item.name !== userToDelete.profile.name));
    setBuyRequests(prev => prev.filter(item => item.name !== userToDelete.profile.name));
  };

  if (isLoading) {
    return (
        <div className="min-h-screen bg-slate-900 flex justify-center items-center">
            <div className="text-center">
                <BookOpenIcon className="w-16 h-16 text-cyan-400 animate-pulse mx-auto" />
                <h1 className="text-2xl font-bold text-slate-100 mt-4">Loading Read n Resell...</h1>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 font-sans pb-24">
      <header className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <BookOpenIcon className="w-10 h-10 text-cyan-400" />
              <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Read n Resell</h1>
            </div>
            {currentUser && (
                <div className="pl-4">
                  <img src={currentUser.profilePicture} alt="User profile" className="w-10 h-10 rounded-full object-cover ring-2 ring-offset-2 ring-offset-slate-800 ring-cyan-500" />
                </div>
            )}
          </div>
        </div>
      </header>

      {notification && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-cyan-600 text-white py-3 px-6 rounded-full shadow-lg animate-fadeIn flex items-center space-x-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="font-medium">{notification}</p>
          </div>
      )}

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div key={viewKey} className="animate-fadeIn">
          {activeView === 'buy' && <BuyView sellListings={sellListings} onAddBuyRequest={addBuyRequest} onStartChat={handleStartChat} currentUser={currentUser} handleAuthAction={handleAuthAction} isAdmin={isAdmin} onDelete={handleDeleteSellListing}/>}
          {activeView === 'sell' && <SellView buyRequests={buyRequests} onAddSellListing={addSellListing} onStartChat={handleStartChat} currentUser={currentUser} handleAuthAction={handleAuthAction} isAdmin={isAdmin} onDelete={handleDeleteBuyRequest} />}
          {activeView === 'chats' && currentUser &&
              <ChatsView 
                  chats={chats} 
                  selectedChatId={selectedChatId}
                  onSelectChat={setSelectedChatId}
                  onSendMessage={handleSendMessage}
                  onMarkAsRead={handleMarkAsRead}
                  currentUser={currentUser}
              />
          }
           {activeView === 'admin' && isAdmin &&
              <AdminView 
                users={users}
                sellListings={sellListings}
                buyRequests={buyRequests}
                onDeleteUser={handleDeleteUser}
                onDeleteSellListing={handleDeleteSellListing}
                onDeleteBuyRequest={handleDeleteBuyRequest}
              />
          }
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 h-20 bg-slate-800/80 backdrop-blur-sm border-t border-slate-700/50 z-30">
        <div className="container mx-auto h-full px-4 sm:px-6 lg:px-8">
            <div className="flex justify-around items-center h-full">
                <button 
                    onClick={() => setActiveView('buy')}
                    className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors duration-200 ${activeView === 'buy' ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'}`}
                >
                    <ShoppingBagIcon className="w-7 h-7" />
                    <span className="text-xs font-medium">Buy</span>
                </button>
                <button 
                    onClick={() => setActiveView('sell')}
                    className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors duration-200 ${activeView === 'sell' ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'}`}
                >
                    <TagIcon className="w-7 h-7" />
                    <span className="text-xs font-medium">Sell</span>
                </button>

                {currentUser ? (
                     <button 
                        onClick={() => setActiveView('chats')}
                        className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors duration-200 relative ${activeView === 'chats' ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'}`}
                    >
                        <ChatBubbleLeftRightIcon className="w-7 h-7" />
                        <span className="text-xs font-medium">Chats</span>
                        {chats.some(c => c.messages.length > 0) && 
                            <span className="absolute top-3 right-[calc(50%-24px)] block h-3 w-3 rounded-full bg-red-500 border-2 border-slate-800"></span>
                        }
                    </button>
                ) : (
                    <button 
                        onClick={() => setShowSignUpModal(true)}
                        className="flex flex-col items-center justify-center space-y-1 w-full h-full text-slate-400 hover:text-cyan-400 transition-colors duration-200"
                    >
                        <UserPlusIcon className="w-7 h-7" />
                        <span className="text-xs font-medium">Sign Up</span>
                    </button>
                )}

                {isAdmin && (
                    <button 
                        onClick={() => setActiveView('admin')}
                        className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors duration-200 ${activeView === 'admin' ? 'text-cyan-400' : 'text-slate-400 hover:text-cyan-400'}`}
                    >
                        <ShieldCheckIcon className="w-7 h-7" />
                        <span className="text-xs font-medium">Admin</span>
                    </button>
                )}
            </div>
        </div>
      </footer>
      
       <div className="fixed bottom-24 right-4 z-40 group">
          <button 
            onClick={() => setShowAdminLoginModal(true)} 
            className="p-3 bg-slate-700 text-slate-300 rounded-full shadow-lg hover:bg-cyan-500 hover:text-slate-900 transition-all duration-300"
          >
              <Cog6ToothIcon className="w-6 h-6" />
              <span className="absolute bottom-full right-0 mb-2 w-max bg-slate-900 text-xs text-white px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">Admin Panel</span>
          </button>
       </div>

       {showSignUpModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-center items-center p-4 transition-opacity animate-fadeIn" onClick={() => setShowSignUpModal(false)}>
              <div className="relative w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                  <SignUpView 
                      onSignUp={handleSignUp} 
                      onClose={() => {
                          setShowSignUpModal(false);
                          setPostAuthAction(null);
                      }}
                  />
              </div>
          </div>
      )}

      {showAdminLoginModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-center items-center p-4 transition-opacity animate-fadeIn" onClick={() => setShowAdminLoginModal(false)}>
              <div className="relative w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <AdminLoginModal onLogin={handleAdminLogin} onClose={() => setShowAdminLoginModal(false)} />
              </div>
          </div>
      )}
    </div>
  );
};

export default App;