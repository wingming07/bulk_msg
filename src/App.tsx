import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Button } from "./components/ui/button";
import { MessageComposer } from "./components/message-composer";
import { ResponseTracker } from "./components/response-tracker";
import { AnalyticsDashboard } from "./components/analytics-dashboard";
import { ContactManager } from "./components/contact-manager";
import { Toaster } from "./components/ui/sonner";
import { 
  MessageSquare, 
  BarChart3, 
  Settings, 
  Users, 
  Send,
  Smartphone,
  UserCog
} from "lucide-react";

interface ContactData {
  id: string;
  name?: string;
  phone: string;
  email?: string;
  group?: string;
  isValid: boolean;
  error?: string;
  selected: boolean;
  createdAt: string;
  lastUsed?: string;
}

interface Response {
  id: string;
  contact: string;
  message: string;
  status: 'sent' | 'delivered' | 'read' | 'replied' | 'failed';
  sentAt: string;
  response?: string;
  responseAt?: string;
}

interface AnalyticsData {
  totalSent: number;
  delivered: number;
  read: number;
  replied: number;
  failed: number;
}

export default function App() {
  const [contacts, setContacts] = useState<ContactData[]>([
    {
      id: 'demo-1',
      name: 'John Smith',
      phone: '+1234567890',
      email: 'john@example.com',
      group: 'VIP Customers',
      isValid: true,
      selected: false,
      createdAt: '2024-12-20T10:00:00Z',
      lastUsed: '2024-12-24T10:30:00Z'
    },
    {
      id: 'demo-2',
      name: 'Sarah Johnson',
      phone: '+1234567891',
      email: 'sarah@example.com',
      group: 'Regular Customers',
      isValid: true,
      selected: false,
      createdAt: '2024-12-21T14:00:00Z',
      lastUsed: '2024-12-24T10:30:00Z'
    },
    {
      id: 'demo-3',
      name: 'Mike Brown',
      phone: '+1234567892',
      group: 'New Leads',
      isValid: true,
      selected: false,
      createdAt: '2024-12-22T09:00:00Z',
      lastUsed: '2024-12-24T10:30:00Z'
    },
    {
      id: 'demo-4',
      phone: '+1234567893',
      group: 'VIP Customers',
      isValid: true,
      selected: false,
      createdAt: '2024-12-23T16:00:00Z'
    },
    {
      id: 'demo-5',
      name: 'Lisa Wilson',
      phone: 'invalid-number',
      isValid: false,
      error: 'Invalid phone number format',
      selected: false,
      createdAt: '2024-12-23T18:00:00Z'
    }
  ]);

  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);

  const [responses, setResponses] = useState<Response[]>([
    {
      id: '1',
      contact: '+1234567890',
      message: 'Welcome to our exclusive business offer! Get 20% off on all premium services.',
      status: 'replied',
      sentAt: '2024-12-24 10:30:00',
      response: 'Sounds interesting! Please send me more details.',
      responseAt: '2024-12-24 10:45:00'
    },
    {
      id: '2',
      contact: '+1234567891',
      message: 'Welcome to our exclusive business offer! Get 20% off on all premium services.',
      status: 'read',
      sentAt: '2024-12-24 10:30:00'
    },
    {
      id: '3',
      contact: '+1234567892',
      message: 'Welcome to our exclusive business offer! Get 20% off on all premium services.',
      status: 'delivered',
      sentAt: '2024-12-24 10:30:00'
    },
    {
      id: '4',
      contact: '+1234567893',
      message: 'Welcome to our exclusive business offer! Get 20% off on all premium services.',
      status: 'failed',
      sentAt: '2024-12-24 10:30:00'
    },
    {
      id: '5',
      contact: '+1234567894',
      message: 'Welcome to our exclusive business offer! Get 20% off on all premium services.',
      status: 'sent',
      sentAt: '2024-12-24 10:30:00'
    }
  ]);

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalSent: 125,
    delivered: 118,
    read: 95,
    replied: 23,
    failed: 7
  });

  const handleSendMessage = (message: string, phoneNumbers: string[]) => {
    const newResponses: Response[] = phoneNumbers.map((phone, index) => ({
      id: Date.now() + index + '',
      contact: phone,
      message,
      status: 'sent',
      sentAt: new Date().toLocaleString()
    }));

    setResponses(prev => [...newResponses, ...prev]);
    
    // Update analytics
    setAnalyticsData(prev => ({
      ...prev,
      totalSent: prev.totalSent + phoneNumbers.length
    }));

    // Update last used timestamp for sent contacts
    const updatedContacts = contacts.map(contact => {
      if (phoneNumbers.includes(contact.phone)) {
        return { ...contact, lastUsed: new Date().toISOString() };
      }
      return contact;
    });
    setContacts(updatedContacts);

    // Simulate message status updates
    setTimeout(() => {
      setResponses(prev => prev.map(response => {
        if (newResponses.some(newResp => newResp.id === response.id)) {
          const statuses = ['delivered', 'read', 'failed'];
          const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
          return { ...response, status: randomStatus as any };
        }
        return response;
      }));

      // Update analytics with simulated results
      const delivered = Math.floor(phoneNumbers.length * 0.85);
      const read = Math.floor(phoneNumbers.length * 0.65);
      const replied = Math.floor(phoneNumbers.length * 0.15);
      const failed = phoneNumbers.length - delivered;

      setAnalyticsData(prev => ({
        totalSent: prev.totalSent,
        delivered: prev.delivered + delivered,
        read: prev.read + read,
        replied: prev.replied + replied,
        failed: prev.failed + failed
      }));
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-green-600">
              <Smartphone className="h-8 w-8" />
              <h1 className="text-2xl">WhatsApp Business</h1>
            </div>
            <span className="text-sm text-gray-500">Bulk Messaging Dashboard</span>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="outline" size="sm">
              <Users className="h-4 w-4 mr-2" />
              Contacts
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl">Bulk Messaging Dashboard</h2>
          <p className="text-gray-600 mt-1">
            Send messages, track responses, and analyze performance all in one place.
          </p>
        </div>

        <Tabs defaultValue="compose" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
            <TabsTrigger value="compose" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Compose
            </TabsTrigger>
            <TabsTrigger value="contacts" className="flex items-center gap-2">
              <UserCog className="h-4 w-4" />
              Contacts
            </TabsTrigger>
            <TabsTrigger value="responses" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Responses
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="space-y-6">
            <MessageComposer 
              onSendMessage={handleSendMessage}
              availableContacts={contacts}
              selectedContactIds={selectedContactIds}
              onContactSelectionChange={setSelectedContactIds}
            />
          </TabsContent>

          <TabsContent value="contacts" className="space-y-6">
            <ContactManager
              contacts={contacts}
              onContactsChange={setContacts}
              onContactsSelect={setSelectedContactIds}
              selectedContacts={new Set(selectedContactIds)}
            />
          </TabsContent>

          <TabsContent value="responses" className="space-y-6">
            <ResponseTracker responses={responses} />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsDashboard data={analyticsData} />
          </TabsContent>
        </Tabs>
      </main>

      <Toaster />
    </div>
  );
}