import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { MessageSquare, CheckCircle, Clock, XCircle } from "lucide-react";

interface Response {
  id: string;
  contact: string;
  message: string;
  status: 'sent' | 'delivered' | 'read' | 'replied' | 'failed';
  sentAt: string;
  response?: string;
  responseAt?: string;
}

interface ResponseTrackerProps {
  responses: Response[];
}

export function ResponseTracker({ responses }: ResponseTrackerProps) {
  const getStatusIcon = (status: Response['status']) => {
    switch (status) {
      case 'sent':
        return <Clock className="h-4 w-4" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'read':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'replied':
        return <MessageSquare className="h-4 w-4 text-purple-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusVariant = (status: Response['status']) => {
    switch (status) {
      case 'sent':
        return 'secondary';
      case 'delivered':
        return 'default';
      case 'read':
        return 'default';
      case 'replied':
        return 'default';
      case 'failed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Message Responses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sent At</TableHead>
                <TableHead>Response</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {responses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No messages sent yet
                  </TableCell>
                </TableRow>
              ) : (
                responses.map((response) => (
                  <TableRow key={response.id}>
                    <TableCell className="font-medium">
                      {response.contact}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {response.message}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(response.status)} className="flex items-center gap-1 w-fit">
                        {getStatusIcon(response.status)}
                        {response.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {response.sentAt}
                    </TableCell>
                    <TableCell>
                      {response.response ? (
                        <div>
                          <p className="text-sm">{response.response}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {response.responseAt}
                          </p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}