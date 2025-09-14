import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { EmojiPicker } from "./emoji-picker";
import { Send, Users, Upload, X, FileSpreadsheet, UserCheck, Clock, Zap } from "lucide-react";
import { toast } from "sonner@2.0.3";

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

interface MessageComposerProps {
  onSendMessage: (message: string, contacts: string[]) => void;
  availableContacts: ContactData[];
  selectedContactIds: string[];
  onContactSelectionChange: (contactIds: string[]) => void;
}

export function MessageComposer({ 
  onSendMessage, 
  availableContacts, 
  selectedContactIds, 
  onContactSelectionChange 
}: MessageComposerProps) {
  const [message, setMessage] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [manualContacts, setManualContacts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sendMode, setSendMode] = useState<'immediate' | 'scheduled'>('immediate');
  const [scheduledTime, setScheduledTime] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
  };

  const handleAddManualContact = () => {
    if (contactInput && !manualContacts.includes(contactInput)) {
      setManualContacts(prev => [...prev, contactInput]);
      setContactInput('');
    }
  };

  const handleRemoveManualContact = (contact: string) => {
    setManualContacts(prev => prev.filter(c => c !== contact));
  };

  const getSelectedContacts = () => {
    const savedContacts = availableContacts
      .filter(c => selectedContactIds.includes(c.id) && c.isValid)
      .map(c => c.phone);
    
    return [...savedContacts, ...manualContacts];
  };

  const handleSendMessage = async () => {
    const allContacts = getSelectedContacts();
    
    if (!message.trim() || allContacts.length === 0) {
      toast.error("Please enter a message and select at least one contact");
      return;
    }

    if (sendMode === 'scheduled' && !scheduledTime) {
      toast.error("Please select a scheduled time");
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call with different timing for scheduled messages
      const delay = sendMode === 'scheduled' ? 1000 : 2000;
      await new Promise(resolve => setTimeout(resolve, delay));
      
      onSendMessage(message, allContacts);
      
      if (sendMode === 'scheduled') {
        toast.success(`Message scheduled for ${new Date(scheduledTime).toLocaleString()} to ${allContacts.length} contacts`);
      } else {
        toast.success(`Message sent to ${allContacts.length} contacts`);
      }
      
      setMessage('');
      setManualContacts([]);
      onContactSelectionChange([]);
    } catch (error) {
      toast.error("Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = () => {
    toast.info("Use the Contact Manager tab to import Excel files with contacts");
  };

  const handleGroupSelect = (group: string) => {
    setSelectedGroup(group);
    if (group === 'all') {
      onContactSelectionChange(availableContacts.filter(c => c.isValid).map(c => c.id));
    } else {
      onContactSelectionChange(
        availableContacts
          .filter(c => c.group === group && c.isValid)
          .map(c => c.id)
      );
    }
  };

  const availableGroups = [...new Set(availableContacts.map(c => c.group).filter(Boolean))];
  const validContacts = availableContacts.filter(c => c.isValid);
  const selectedValidContacts = availableContacts.filter(c => 
    selectedContactIds.includes(c.id) && c.isValid
  );
  const totalContacts = selectedValidContacts.length + manualContacts.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Compose Message
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{validContacts.length} contacts available</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Message Content */}
        <div>
          <Label htmlFor="message">Message Content</Label>
          <div className="flex gap-2 mt-1">
            <Textarea
              id="message"
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[120px] resize-none"
            />
            <div className="flex flex-col gap-2">
              <EmojiPicker onEmojiSelect={handleEmojiSelect} />
              <Button variant="outline" size="sm" onClick={handleFileUpload}>
                <Upload className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Characters: {message.length}/1000
          </p>
        </div>

        {/* Contact Selection */}
        <div>
          <Label>Select Recipients</Label>
          <Tabs defaultValue="saved" className="mt-2">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="saved" className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                Saved Contacts
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                Manual Entry
              </TabsTrigger>
            </TabsList>

            <TabsContent value="saved" className="space-y-4">
              {validContacts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">No contacts available</p>
                  <p className="text-sm">Use the Contact Manager to import or add contacts</p>
                </div>
              ) : (
                <>
                  {/* Quick Group Selection */}
                  {availableGroups.length > 0 && (
                    <div className="space-y-2">
                      <Label>Quick Select by Group</Label>
                      <Select value={selectedGroup} onValueChange={handleGroupSelect}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Contacts ({validContacts.length})</SelectItem>
                          {availableGroups.map(group => {
                            const groupCount = validContacts.filter(c => c.group === group).length;
                            return (
                              <SelectItem key={group} value={group}>
                                {group} ({groupCount})
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Selected Contacts Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">
                          {selectedValidContacts.length} saved contacts selected
                        </span>
                      </div>
                      {selectedValidContacts.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onContactSelectionChange([])}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Clear All
                        </Button>
                      )}
                    </div>
                    {selectedValidContacts.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {selectedValidContacts.slice(0, 10).map((contact) => (
                          <Badge key={contact.id} variant="secondary" className="text-xs">
                            {contact.name || contact.phone}
                          </Badge>
                        ))}
                        {selectedValidContacts.length > 10 && (
                          <Badge variant="secondary" className="text-xs">
                            +{selectedValidContacts.length - 10} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="manual" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manual-contact">Add Individual Contacts</Label>
                <div className="flex gap-2">
                  <Input
                    id="manual-contact"
                    placeholder="Enter phone number (e.g., +1234567890)"
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddManualContact()}
                  />
                  <Button onClick={handleAddManualContact} variant="outline" size="sm">
                    Add
                  </Button>
                </div>
              </div>
              
              {manualContacts.length > 0 && (
                <div className="space-y-2">
                  <Label>Manual Contacts ({manualContacts.length})</Label>
                  <div className="flex flex-wrap gap-2">
                    {manualContacts.map((contact, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {contact}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-500"
                          onClick={() => handleRemoveManualContact(contact)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Send Options */}
        <div className="space-y-4">
          <Label>Send Options</Label>
          <Tabs value={sendMode} onValueChange={setSendMode}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="immediate" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Send Now
              </TabsTrigger>
              <TabsTrigger value="scheduled" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Schedule
              </TabsTrigger>
            </TabsList>

            <TabsContent value="scheduled" className="space-y-2">
              <Label htmlFor="schedule-time">Schedule Time</Label>
              <Input
                id="schedule-time"
                type="datetime-local"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Send Button */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>
                Total recipients: {totalContacts}
                {selectedValidContacts.length > 0 && (
                  <span> ({selectedValidContacts.length} saved</span>
                )}
                {manualContacts.length > 0 && (
                  <span> + {manualContacts.length} manual</span>
                )}
                {selectedValidContacts.length > 0 && manualContacts.length > 0 && ')'}
              </span>
            </div>
          </div>
          
          <Button 
            onClick={handleSendMessage} 
            disabled={isLoading || !message.trim() || totalContacts === 0}
            className="w-full"
            size="lg"
          >
            {isLoading ? (
              "Processing..."
            ) : sendMode === 'scheduled' ? (
              `Schedule Message for ${totalContacts} Contact${totalContacts !== 1 ? 's' : ''}`
            ) : (
              `Send Message to ${totalContacts} Contact${totalContacts !== 1 ? 's' : ''}`
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}