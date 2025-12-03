import { Contact } from './types';

// Mock contacts data - ready for backend integration
export const mockContacts: Contact[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    phoneNumber: '+1 (555) 123-4567',
    lastTransaction: new Date('2025-11-16'),
    isRegistered: true,
  },
  {
    id: '2',
    name: 'Mike Chen',
    phoneNumber: '+1 (555) 234-5678',
    lastTransaction: new Date('2025-11-15'),
    isRegistered: true,
  },
  {
    id: '3',
    name: 'Emma Davis',
    phoneNumber: '+1 (555) 345-6789',
    lastTransaction: new Date('2025-11-14'),
    isRegistered: false,
    invitedAt: new Date('2025-11-18'), // Show as recently invited
  },
  {
    id: '4',
    name: 'James Wilson',
    phoneNumber: '+1 (555) 456-7890',
    lastTransaction: new Date('2025-11-13'),
    isRegistered: true,
  },
];
