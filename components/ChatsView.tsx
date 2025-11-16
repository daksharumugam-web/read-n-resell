import React, { useState, useEffect, useRef } from 'react';
import type { ChatThread, UserProfile, ChatMessage } from '../types';
import { PaperAirplaneIcon, BookOpenIcon, CheckIcon, DoubleCheckIcon } from './icons';

const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
};

const formatTimestamp = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
};

interface ChatsViewProps {
    chats: ChatThread[];
    selectedChatId: string | null;
    onSelectChat: (id: string) => void;
    onSendMessage: (chatId: string, text: string) => void;
    onMarkAsRead: (chatId: string) => void;
    currentUser: UserProfile;
}

const ChatsView: React.FC<ChatsViewProps> = ({ chats, selectedChatId, onSelectChat, onSendMessage, onMarkAsRead, currentUser }) => {
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const activeChat = chats.find(c => c.id === selectedChatId);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeChat?.messages, isTyping]);

    useEffect(() => {
        if (selectedChatId && activeChat) {
            onMarkAsRead(selectedChatId);
        }
    }, [selectedChatId, activeChat?.messages, onMarkAsRead]);


    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() && selectedChatId) {
            onSendMessage(selectedChatId, newMessage.trim());
            setNewMessage('');
            setIsTyping(true);
            setTimeout(() => setIsTyping(false), 1800);
        }
    };
    
    useEffect(() => {
        if (!selectedChatId && chats.length > 0) {
            onSelectChat(chats[0].id);
        }
    }, [selectedChatId, chats, onSelectChat]);

    return (
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl shadow-2xl h-[calc(100vh-10rem)] flex overflow-hidden">
            {/* Chat List Sidebar */}
            <aside className="w-full md:w-1/3 border-r border-slate-700 flex-col hidden md:flex">
                <div className="p-4 border-b border-slate-700">
                    <h2 className="text-xl font-bold text-slate-100">Conversations</h2>
                </div>
                <div className="flex-grow overflow-y-auto">
                    {chats.map(chat => {
                        const otherParticipant = chat.participantNames.find(name => name !== currentUser.name) || 'User';
                        const lastMessage = chat.messages[chat.messages.length - 1];
                        return (
                            <div
                                key={chat.id}
                                onClick={() => onSelectChat(chat.id)}
                                className={`p-4 cursor-pointer border-b border-slate-700/50 flex items-start space-x-4 transition-colors ${selectedChatId === chat.id ? 'bg-cyan-500/10' : 'hover:bg-slate-700/50'}`}
                            >
                                <div className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center">
                                    <img src={`https://api.dicebear.com/8.x/adventurer/svg?seed=${otherParticipant}`} alt={otherParticipant} className="w-10 h-10 rounded-full" />
                                </div>
                                <div className="flex-grow overflow-hidden">
                                    <div className="flex justify-between items-center">
                                        <p className="font-bold text-slate-100 truncate">{otherParticipant}</p>
                                        {lastMessage && <p className="text-xs text-slate-400 flex-shrink-0">{timeSince(lastMessage.timestamp)}</p>}
                                    </div>
                                    <p className="text-sm text-cyan-400 truncate">{chat.bookName}</p>
                                    <p className="text-sm text-slate-400 truncate">{lastMessage?.text || 'No messages yet'}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </aside>

            {/* Active Chat Window */}
            <main className="w-full md:w-2/3 flex flex-col">
                {activeChat ? (
                    <>
                        <div className="p-4 border-b border-slate-700 flex items-center space-x-3 bg-slate-800">
                            <div className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center">
                                 <img src={`https://api.dicebear.com/8.x/adventurer/svg?seed=${activeChat.participantNames.find(name => name !== currentUser.name)}`} alt="participant" className="w-10 h-10 rounded-full" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-100">{activeChat.participantNames.find(name => name !== currentUser.name)}</h3>
                                <p className="text-sm text-slate-400">Regarding: {activeChat.bookName}</p>
                            </div>
                        </div>
                        <div className="flex-grow p-6 overflow-y-auto bg-slate-900">
                            <div className="space-y-4">
                                {activeChat.messages.map((message: ChatMessage) => (
                                    <div key={message.id} className={`flex items-end gap-2 ${message.senderName === currentUser.name ? 'justify-end' : 'justify-start'}`}>
                                        {message.senderName !== currentUser.name && (
                                           <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center self-end">
                                                <img src={`https://api.dicebear.com/8.x/adventurer/svg?seed=${message.senderName}`} alt={message.senderName} className="w-8 h-8 rounded-full" />
                                            </div>
                                        )}
                                        <div className={`max-w-md p-3 rounded-2xl ${message.senderName === currentUser.name ? 'bg-cyan-500 text-slate-900 font-medium rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
                                            <p className="break-words">{message.text}</p>
                                            <div className={`flex items-center justify-end gap-2 mt-1 ${message.senderName === currentUser.name ? 'text-cyan-900/70' : 'text-slate-400'}`}>
                                                <p className="text-xs">{formatTimestamp(message.timestamp)}</p>
                                                {message.senderName === currentUser.name && (
                                                    message.read ? 
                                                    <DoubleCheckIcon className="w-5 h-5 text-blue-400" /> : 
                                                    <CheckIcon className="w-5 h-5 text-slate-400" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                 {isTyping && (
                                    <div className="flex items-end gap-2 justify-start animate-fadeIn">
                                        <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center self-end">
                                            <img src={`https://api.dicebear.com/8.x/adventurer/svg?seed=${activeChat.participantNames.find(n => n !== currentUser.name)}`} alt="typing user" className="w-8 h-8 rounded-full" />
                                        </div>
                                        <div className="max-w-md p-3 rounded-2xl bg-slate-700 text-slate-200 rounded-bl-none">
                                            <div className="flex items-center space-x-1">
                                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse" style={{ animationDelay: '0s' }}></span>
                                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></span>
                                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>
                        </div>
                        <div className="p-4 bg-slate-800 border-t border-slate-700">
                            <form onSubmit={handleSend} className="flex items-center space-x-3">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    className="w-full bg-slate-700 border-slate-600 rounded-full shadow-sm focus:ring-cyan-500 focus:border-cyan-500 py-2 px-4 text-white"
                                />
                                <button type="submit" className="bg-cyan-500 text-slate-900 rounded-full p-3 hover:bg-cyan-400 transition-colors flex-shrink-0 disabled:bg-slate-600 disabled:text-slate-400" disabled={!newMessage.trim()}>
                                    <PaperAirplaneIcon className="w-5 h-5" />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-grow flex flex-col justify-center items-center text-center p-8 bg-slate-900">
                         <BookOpenIcon className="w-16 h-16 text-slate-700 mb-4" />
                        <h3 className="text-xl font-bold text-slate-300">Welcome to your Chats</h3>
                        <p className="text-slate-500 mt-2 max-w-sm">Select a conversation from the left panel to start messaging. Your conversations about buying and selling books will appear here.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ChatsView;