import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Checkbox } from "./ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ExcelImporter } from "./excel-importer";
import { 
  Users, 
  Plus, 
  FileSpreadsheet, 
  Search, 
  Filter, 
  Download,
  Edit,
  Trash2,
  Tag,
  UserPlus
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import * as XLSX from 'xlsx';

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

interface ContactManagerProps {
  contacts: ContactData[];
  onContactsChange: (contacts: ContactData[]) => void;
  onContactsSelect: (contacts: string[]) => void;
  selectedContacts: Set<string>;
}

export function ContactManager({ 
  contacts, 
  onContactsChange, 
  onContactsSelect,
  selectedContacts 
}: ContactManagerProps) {
  const [showImporter, setShowImporter] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'valid' | 'invalid'>('all');
  const [editingContact, setEditingContact] = useState<ContactData | null>(null);
  const [newContact, setNewContact] = useState({ name: '', phone: '', email: '', group: '' });
  const [showNewContactDialog, setShowNewContactDialog] = useState(false);

  const groups = [...new Set(contacts.map(c => c.group).filter(Boolean))];

  const validatePhoneNumber = (phone: string): { isValid: boolean; formatted: string; error?: string } => {
    if (!phone) return { isValid: false, formatted: '', error: 'Phone number is required' };
    
    let cleaned = phone.toString().replace(/[^\d+]/g, '');
    
    if (!cleaned.startsWith('+') && cleaned.length > 10) {
      cleaned = '+' + cleaned;
    }
    
    if (cleaned.length < 8) {
      return { isValid: false, formatted: cleaned, error: 'Phone number too short' };
    }
    
    if (cleaned.length > 15) {
      return { isValid: false, formatted: cleaned, error: 'Phone number too long' };
    }
    
    return { isValid: true, formatted: cleaned };
  };

  const handleImportContacts = (importedContacts: ContactData[]) => {
    const updatedContacts = [...contacts];
    let addedCount = 0;
    let updatedCount = 0;

    importedContacts.forEach(imported => {
      const existingIndex = updatedContacts.findIndex(c => c.phone === imported.phone);
      
      if (existingIndex >= 0) {
        // Update existing contact
        updatedContacts[existingIndex] = {
          ...updatedContacts[existingIndex],
          ...imported,
          id: updatedContacts[existingIndex].id, // Keep original ID
          createdAt: updatedContacts[existingIndex].createdAt, // Keep original creation date
        };
        updatedCount++;
      } else {
        // Add new contact
        updatedContacts.push({
          ...imported,
          id: `contact-${Date.now()}-${Math.random()}`,
          createdAt: new Date().toISOString(),
        });
        addedCount++;
      }
    });

    onContactsChange(updatedContacts);
    setShowImporter(false);
    toast.success(`Import complete: ${addedCount} added, ${updatedCount} updated`);
  };

  const handleAddContact = () => {
    if (!newContact.phone) {
      toast.error('Phone number is required');
      return;
    }

    const validation = validatePhoneNumber(newContact.phone);
    const existingContact = contacts.find(c => c.phone === validation.formatted);
    
    if (existingContact) {
      toast.error('Contact with this phone number already exists');
      return;
    }

    const contact: ContactData = {
      id: `contact-${Date.now()}-${Math.random()}`,
      name: newContact.name || undefined,
      phone: validation.formatted,
      email: newContact.email || undefined,
      group: newContact.group || undefined,
      isValid: validation.isValid,
      error: validation.error,
      selected: false,
      createdAt: new Date().toISOString(),
    };

    onContactsChange([...contacts, contact]);
    setNewContact({ name: '', phone: '', email: '', group: '' });
    setShowNewContactDialog(false);
    toast.success('Contact added successfully');
  };

  const handleDeleteContact = (contactId: string) => {
    const updatedContacts = contacts.filter(c => c.id !== contactId);
    onContactsChange(updatedContacts);
    toast.success('Contact deleted');
  };

  const handleBulkDelete = () => {
    const updatedContacts = contacts.filter(c => !selectedContacts.has(c.id));
    onContactsChange(updatedContacts);
    onContactsSelect([]);
    toast.success(`Deleted ${selectedContacts.size} contacts`);
  };

  const handleExportContacts = () => {
    const exportData = contacts.map(c => ({
      Name: c.name || '',
      Phone: c.phone,
      Email: c.email || '',
      Group: c.group || '',
      Status: c.isValid ? 'Valid' : 'Invalid',
      'Created At': new Date(c.createdAt).toLocaleDateString(),
      'Last Used': c.lastUsed ? new Date(c.lastUsed).toLocaleDateString() : '',
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
    XLSX.writeFile(wb, `contacts-${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Contacts exported successfully');
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = !searchTerm || 
      contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.phone.includes(searchTerm) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesGroup = filterGroup === 'all' || contact.group === filterGroup;
    
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'valid' && contact.isValid) ||
      (filterStatus === 'invalid' && !contact.isValid);
    
    return matchesSearch && matchesGroup && matchesStatus;
  });

  const toggleContactSelection = (contactId: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    onContactsSelect(Array.from(newSelected));
  };

  const toggleAllContacts = () => {
    const allSelected = filteredContacts.every(c => selectedContacts.has(c.id));
    if (allSelected) {
      onContactsSelect([]);
    } else {
      onContactsSelect(filteredContacts.map(c => c.id));
    }
  };

  const validCount = contacts.filter(c => c.isValid).length;
  const invalidCount = contacts.filter(c => !c.isValid).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Contact Manager
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Total: {contacts.length}</span>
              <span className="text-green-600">Valid: {validCount}</span>
              <span className="text-red-600">Invalid: {invalidCount}</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <Dialog open={showNewContactDialog} onOpenChange={setShowNewContactDialog}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Contact</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Name</label>
                    <Input
                      value={newContact.name}
                      onChange={(e) => setNewContact(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Contact name (optional)"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone Number *</label>
                    <Input
                      value={newContact.phone}
                      onChange={(e) => setNewContact(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1234567890"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      value={newContact.email}
                      onChange={(e) => setNewContact(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="email@example.com (optional)"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Group</label>
                    <Input
                      value={newContact.group}
                      onChange={(e) => setNewContact(prev => ({ ...prev, group: e.target.value }))}
                      placeholder="Customer group (optional)"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleAddContact}>Add Contact</Button>
                    <Button variant="outline" onClick={() => setShowNewContactDialog(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Button variant="outline" onClick={() => setShowImporter(true)}>
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Import Excel
            </Button>

            <Button variant="outline" onClick={handleExportContacts}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>

            {selectedContacts.size > 0 && (
              <Button variant="destructive" onClick={handleBulkDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected ({selectedContacts.size})
              </Button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search contacts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>

            <Select value={filterGroup} onValueChange={setFilterGroup}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                {groups.map(group => (
                  <SelectItem key={group} value={group}>{group}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="valid">Valid Only</SelectItem>
                <SelectItem value="invalid">Invalid Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Contacts Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={filteredContacts.length > 0 && filteredContacts.every(c => selectedContacts.has(c.id))}
                      onCheckedChange={toggleAllContacts}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Group</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      {contacts.length === 0 ? 'No contacts yet. Add or import contacts to get started.' : 'No contacts match the current filters.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedContacts.has(contact.id)}
                          onCheckedChange={() => toggleContactSelection(contact.id)}
                        />
                      </TableCell>
                      <TableCell>{contact.name || '-'}</TableCell>
                      <TableCell className="font-mono">{contact.phone}</TableCell>
                      <TableCell>{contact.email || '-'}</TableCell>
                      <TableCell>
                        {contact.group && (
                          <Badge variant="secondary">
                            <Tag className="h-3 w-3 mr-1" />
                            {contact.group}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={contact.isValid ? "default" : "destructive"}>
                          {contact.isValid ? 'Valid' : 'Invalid'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteContact(contact.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Excel Importer Dialog */}
      {showImporter && (
        <Dialog open={showImporter} onOpenChange={setShowImporter}>
          <DialogContent className="max-w-none w-[90vw] h-[90vh] overflow-y-auto">
            <ExcelImporter
              onContactsImported={handleImportContacts}
              onClose={() => setShowImporter(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}