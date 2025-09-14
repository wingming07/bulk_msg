import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription } from "./ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Checkbox } from "./ui/checkbox";
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Download,
  Users,
  Filter,
  Eye,
  Trash2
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
}

interface ExcelImporterProps {
  onContactsImported: (contacts: ContactData[]) => void;
  onClose?: () => void;
}

export function ExcelImporter({ onContactsImported, onClose }: ExcelImporterProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rawData, setRawData] = useState<any[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<{[key: string]: string}>({});
  const [contacts, setContacts] = useState<ContactData[]>([]);
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview' | 'complete'>('upload');
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
  const [filterValid, setFilterValid] = useState<'all' | 'valid' | 'invalid'>('all');

  const validatePhoneNumber = (phone: string): { isValid: boolean; formatted: string; error?: string } => {
    if (!phone) return { isValid: false, formatted: '', error: 'Phone number is required' };
    
    // Remove all non-numeric characters except +
    let cleaned = phone.toString().replace(/[^\d+]/g, '');
    
    // Add + if missing and number seems international
    if (!cleaned.startsWith('+') && cleaned.length > 10) {
      cleaned = '+' + cleaned;
    }
    
    // Basic validation
    if (cleaned.length < 8) {
      return { isValid: false, formatted: cleaned, error: 'Phone number too short' };
    }
    
    if (cleaned.length > 15) {
      return { isValid: false, formatted: cleaned, error: 'Phone number too long' };
    }
    
    return { isValid: true, formatted: cleaned };
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, []);

  const handleFileSelect = (selectedFile: File) => {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];

    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Please select a valid Excel file (.xlsx, .xls) or CSV file');
      return;
    }

    setFile(selectedFile);
    processFile(selectedFile);
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setProgress(0);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      setProgress(25);
      
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      const headers = jsonData[0] as string[];
      const dataRows = jsonData.slice(1) as any[][];
      
      setProgress(50);
      
      setHeaders(headers);
      setRawData(dataRows);
      
      // Auto-detect column mappings
      const autoMapping: {[key: string]: string} = {};
      headers.forEach((header, index) => {
        const lowerHeader = header.toLowerCase();
        if (lowerHeader.includes('phone') || lowerHeader.includes('mobile') || lowerHeader.includes('number')) {
          autoMapping['phone'] = index.toString();
        } else if (lowerHeader.includes('name') || lowerHeader.includes('first') || lowerHeader.includes('last')) {
          if (!autoMapping['name']) autoMapping['name'] = index.toString();
        } else if (lowerHeader.includes('email') || lowerHeader.includes('mail')) {
          autoMapping['email'] = index.toString();
        } else if (lowerHeader.includes('group') || lowerHeader.includes('category') || lowerHeader.includes('tag')) {
          autoMapping['group'] = index.toString();
        }
      });
      
      setColumnMapping(autoMapping);
      setProgress(75);
      
      toast.success(`Successfully loaded ${dataRows.length} rows from Excel file`);
      setStep('mapping');
      setProgress(100);
    } catch (error) {
      toast.error('Error processing file: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMapping = () => {
    if (!columnMapping.phone) {
      toast.error('Please select a column for phone numbers');
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    const processedContacts: ContactData[] = rawData.map((row, index) => {
      const phoneIndex = parseInt(columnMapping.phone);
      const nameIndex = columnMapping.name ? parseInt(columnMapping.name) : -1;
      const emailIndex = columnMapping.email ? parseInt(columnMapping.email) : -1;
      const groupIndex = columnMapping.group ? parseInt(columnMapping.group) : -1;

      const phoneValue = row[phoneIndex];
      const validation = validatePhoneNumber(phoneValue);

      return {
        id: `contact-${index}`,
        name: nameIndex >= 0 ? row[nameIndex] : undefined,
        phone: validation.formatted,
        email: emailIndex >= 0 ? row[emailIndex] : undefined,
        group: groupIndex >= 0 ? row[groupIndex] : undefined,
        isValid: validation.isValid,
        error: validation.error,
        selected: validation.isValid
      };
    });

    // Remove duplicates
    const uniqueContacts = processedContacts.reduce((acc, contact) => {
      const existing = acc.find(c => c.phone === contact.phone);
      if (!existing && contact.phone) {
        acc.push(contact);
      }
      return acc;
    }, [] as ContactData[]);

    setContacts(uniqueContacts);
    setSelectedContacts(new Set(uniqueContacts.filter(c => c.isValid).map(c => c.id)));
    setStep('preview');
    setIsProcessing(false);
    
    const validCount = uniqueContacts.filter(c => c.isValid).length;
    const invalidCount = uniqueContacts.filter(c => !c.isValid).length;
    const duplicatesRemoved = processedContacts.length - uniqueContacts.length;
    
    toast.success(`Processed ${uniqueContacts.length} contacts (${validCount} valid, ${invalidCount} invalid${duplicatesRemoved > 0 ? `, ${duplicatesRemoved} duplicates removed` : ''})`);
  };

  const handleImport = () => {
    const selectedContactsList = contacts.filter(c => selectedContacts.has(c.id));
    onContactsImported(selectedContactsList);
    toast.success(`Imported ${selectedContactsList.length} contacts successfully`);
    setStep('complete');
  };

  const toggleContactSelection = (contactId: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const toggleAllContacts = () => {
    const filteredContacts = getFilteredContacts();
    const allSelected = filteredContacts.every(c => selectedContacts.has(c.id));
    
    const newSelected = new Set(selectedContacts);
    filteredContacts.forEach(contact => {
      if (allSelected) {
        newSelected.delete(contact.id);
      } else {
        newSelected.add(contact.id);
      }
    });
    setSelectedContacts(newSelected);
  };

  const getFilteredContacts = () => {
    return contacts.filter(contact => {
      switch (filterValid) {
        case 'valid':
          return contact.isValid;
        case 'invalid':
          return !contact.isValid;
        default:
          return true;
      }
    });
  };

  const exportContacts = () => {
    const selectedContactsList = contacts.filter(c => selectedContacts.has(c.id));
    const ws = XLSX.utils.json_to_sheet(selectedContactsList.map(c => ({
      Name: c.name || '',
      Phone: c.phone,
      Email: c.email || '',
      Group: c.group || '',
      Status: c.isValid ? 'Valid' : 'Invalid',
      Error: c.error || ''
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
    XLSX.writeFile(wb, 'exported-contacts.xlsx');
    toast.success('Contacts exported successfully');
  };

  const filteredContacts = getFilteredContacts();
  const validCount = contacts.filter(c => c.isValid).length;
  const invalidCount = contacts.filter(c => !c.isValid).length;
  const selectedCount = selectedContacts.size;

  if (step === 'upload') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Import Contacts from Excel
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging 
                ? 'border-primary bg-primary/5' 
                : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg mb-2">Drop your Excel file here</h3>
            <p className="text-muted-foreground mb-4">
              Supports .xlsx, .xls, and .csv files
            </p>
            <Input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
              id="file-upload"
            />
            <Button asChild>
              <label htmlFor="file-upload" className="cursor-pointer">
                Choose File
              </label>
            </Button>
          </div>

          {isProcessing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Processing file...</span>
                <span className="text-sm">{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (step === 'mapping') {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Map Columns
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Map your Excel columns to contact fields. Phone number is required.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone-column">Phone Number Column *</Label>
              <Select 
                value={columnMapping.phone || ''} 
                onValueChange={(value) => setColumnMapping(prev => ({...prev, phone: value}))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select phone column" />
                </SelectTrigger>
                <SelectContent>
                  {headers.map((header, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name-column">Name Column</Label>
              <Select 
                value={columnMapping.name || ''} 
                onValueChange={(value) => setColumnMapping(prev => ({...prev, name: value}))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select name column (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {headers.map((header, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-column">Email Column</Label>
              <Select 
                value={columnMapping.email || ''} 
                onValueChange={(value) => setColumnMapping(prev => ({...prev, email: value}))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select email column (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {headers.map((header, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="group-column">Group/Category Column</Label>
              <Select 
                value={columnMapping.group || ''} 
                onValueChange={(value) => setColumnMapping(prev => ({...prev, group: value}))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select group column (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {headers.map((header, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleMapping} disabled={!columnMapping.phone || isProcessing}>
              {isProcessing ? 'Processing...' : 'Process Contacts'}
            </Button>
            <Button variant="outline" onClick={() => setStep('upload')}>
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (step === 'preview') {
    return (
      <Card className="w-full max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Preview & Select Contacts
          </CardTitle>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Total: {contacts.length}</span>
            <span className="text-green-600">Valid: {validCount}</span>
            <span className="text-red-600">Invalid: {invalidCount}</span>
            <span className="text-blue-600">Selected: {selectedCount}</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Select value={filterValid} onValueChange={setFilterValid}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Contacts ({contacts.length})</SelectItem>
                <SelectItem value="valid">Valid Only ({validCount})</SelectItem>
                <SelectItem value="invalid">Invalid Only ({invalidCount})</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={toggleAllContacts}>
                {filteredContacts.every(c => selectedContacts.has(c.id)) ? 'Deselect All' : 'Select All'}
              </Button>
              <Button variant="outline" size="sm" onClick={exportContacts}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          <div className="border rounded-lg max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={filteredContacts.length > 0 && filteredContacts.every(c => selectedContacts.has(c.id))}
                      onCheckedChange={toggleAllContacts}
                    />
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Group</TableHead>
                  <TableHead>Error</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedContacts.has(contact.id)}
                        onCheckedChange={() => toggleContactSelection(contact.id)}
                      />
                    </TableCell>
                    <TableCell>
                      {contact.isValid ? (
                        <Badge variant="default" className="bg-green-500">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Valid
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Invalid
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{contact.name || '-'}</TableCell>
                    <TableCell className="font-mono">{contact.phone}</TableCell>
                    <TableCell>{contact.email || '-'}</TableCell>
                    <TableCell>
                      {contact.group && (
                        <Badge variant="secondary">{contact.group}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-red-600 text-sm">
                      {contact.error || '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep('mapping')}>
              Back to Mapping
            </Button>
            <Button onClick={handleImport} disabled={selectedCount === 0}>
              <Users className="h-4 w-4 mr-2" />
              Import {selectedCount} Contacts
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (step === 'complete') {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="text-center py-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl mb-2">Import Complete!</h3>
          <p className="text-muted-foreground mb-4">
            Successfully imported {selectedCount} contacts
          </p>
          <Button onClick={onClose}>
            Continue
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}