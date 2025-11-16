export interface UserProfile {
  name: string;
  college: string;
  course: string;
  year?: string;
  whatsappNumber: string;
  email?: string;
  profilePicture: string; // base64 data URL
}

export interface User {
  id: string;
  profile: UserProfile;
}

export interface ChatMessage {
  id: string;
  senderName: string; 
  text: string;
  timestamp: Date;
  read?: boolean;
}

export interface ChatThread {
  id: string; 
  listingId: string; 
  bookName: string;
  participantNames: [string, string]; 
  messages: ChatMessage[];
}

export interface BuyRequest {
  id: string;
  name: string;
  college: string;
  course: string;
  year?: string;
  profilePicture: string;
  bookName: string;
  whatsappNumber: string; // Not displayed publicly
  address?: string;
  demands?: string;
  timestamp: Date;
}

export interface SellListing {
  id:string;
  name:string;
  college: string;
  course: string;
  year?: string;
  profilePicture: string;
  bookName: string;
  whatsappNumber: string; // Not displayed publicly
  address?: string;
  description?: string;
  bookImage: string; // base64 data URL
  timestamp: Date;
}