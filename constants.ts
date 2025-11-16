import type { SellListing, BuyRequest, ChatThread, User } from './types';

export const MOCK_SELL_LISTINGS: SellListing[] = [
  {
    id: 'sl1',
    name: 'Alice Johnson',
    college: 'State University',
    course: 'Computer Science',
    year: '3rd Year',
    profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Alice',
    bookName: 'Introduction to Algorithms, 3rd Edition',
    whatsappNumber: '123-456-7890',
    address: 'Oak Hall, Room 201',
    description: 'Book is in excellent condition, almost new. No markings or highlights.',
    bookImage: 'https://picsum.photos/seed/book1/400/500',
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
  },
  {
    id: 'sl2',
    name: 'Bob Williams',
    college: 'City College',
    course: 'Mechanical Engineering',
    year: '4th Year',
    profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Bob',
    bookName: 'The C Programming Language',
    whatsappNumber: '234-567-8901',
    address: 'Maple Residence',
    description: 'Slightly used, cover has minor wear. Pages are clean. Great for beginners.',
    bookImage: 'https://picsum.photos/seed/book2/400/500',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
];

export const MOCK_BUY_REQUESTS: BuyRequest[] = [
  {
    id: 'br1',
    name: 'Charlie Brown',
    college: 'State University',
    course: 'Information Technology',
    year: '2nd Year',
    profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Charlie',
    bookName: 'Data Structures and Algorithms in Java',
    whatsappNumber: '345-678-9012',
    address: 'Pine Hall, Room 105',
    demands: 'Looking for the 2nd edition specifically. Must be in readable condition. Willing to negotiate price.',
    timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
  },
  {
    id: 'br2',
    name: 'Diana Prince',
    college: 'Metropolis University',
    course: 'Chemistry',
    year: '1st Year',
    profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Diana',
    bookName: 'Organic Chemistry by Paula Yurkanis Bruice',
    whatsappNumber: '456-789-0123',
    address: 'Themyscira Block',
    demands: 'Need the latest edition for my upcoming exams. Can pick up from anywhere on campus.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
  },
];

export const MOCK_CHATS: ChatThread[] = [
  {
    id: 'sl1-Alice Johnson-Me',
    listingId: 'sl1',
    bookName: 'Introduction to Algorithms, 3rd Edition',
    participantNames: ['Alice Johnson', 'Me'],
    messages: [
      {
        id: 'msg1',
        senderName: 'Me',
        text: 'Hi Alice, is the algorithms book still available?',
        timestamp: new Date(Date.now() - 1000 * 60 * 10),
      },
      {
        id: 'msg2',
        senderName: 'Alice Johnson',
        text: 'Hey! Yes, it is. It\'s in great condition.',
        timestamp: new Date(Date.now() - 1000 * 60 * 8),
      },
       {
        id: 'msg3',
        senderName: 'Me',
        text: 'Awesome. Can we meet up tomorrow on campus?',
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
      },
    ]
  },
  {
    id: 'br1-Charlie Brown-Me',
    listingId: 'br1',
    bookName: 'Data Structures and Algorithms in Java',
    participantNames: ['Charlie Brown', 'Me'],
    messages: [
       {
        id: 'msg4',
        senderName: 'Me',
        text: 'Hi Charlie, I saw you\'re looking for the DSA book. I have a copy I can sell.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60),
      },
    ]
  }
];


export const MOCK_USERS: User[] = [
    {
        id: 'user1',
        profile: {
            name: 'Alice Johnson',
            college: 'State University',
            course: 'Computer Science',
            year: '3rd Year',
            whatsappNumber: '123-456-7890',
            email: 'alice.j@university.edu',
            profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Alice',
        }
    },
    {
        id: 'user2',
        profile: {
            name: 'Bob Williams',
            college: 'City College',
            course: 'Mechanical Engineering',
            year: '4th Year',
            whatsappNumber: '234-567-8901',
            email: 'bob.w@citycollege.com',
            profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Bob',
        }
    },
    {
        id: 'user3',
        profile: {
            name: 'Charlie Brown',
            college: 'State University',
            course: 'Information Technology',
            year: '2nd Year',
            whatsappNumber: '345-678-9012',
            email: 'charlie.brown@university.edu',
            profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Charlie',
        }
    },
     {
        id: 'user4',
        profile: {
            name: 'Diana Prince',
            college: 'Metropolis University',
            course: 'Chemistry',
            year: '1st Year',
            whatsappNumber: '456-789-0123',
            email: 'diana.p@metropolisu.com',
            profilePicture: 'https://api.dicebear.com/8.x/adventurer/svg?seed=Diana',
        }
    }
]
