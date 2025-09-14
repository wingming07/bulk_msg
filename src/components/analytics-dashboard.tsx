import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { CircularProgress } from "./circular-progress";
import { BarChart3, Users, MessageSquare, TrendingUp } from "lucide-react";

interface AnalyticsData {
  totalSent: number;
  delivered: number;
  read: number;
  replied: number;
  failed: number;
}

interface AnalyticsDashboardProps {
  data: AnalyticsData;
}

export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const deliveryRate = data.totalSent > 0 ? Math.round((data.delivered / data.totalSent) * 100) : 0;
  const readRate = data.totalSent > 0 ? Math.round((data.read / data.totalSent) * 100) : 0;
  const responseRate = data.totalSent > 0 ? Math.round((data.replied / data.totalSent) * 100) : 0;
  const failureRate = data.totalSent > 0 ? Math.round((data.failed / data.totalSent) * 100) : 0;

  const stats = [
    {
      title: "Messages Sent",
      value: data.totalSent,
      icon: MessageSquare,
      color: "text-blue-600"
    },
    {
      title: "Delivered",
      value: data.delivered,
      icon: TrendingUp,
      color: "text-green-600"
    },
    {
      title: "Read",
      value: data.read,
      icon: Users,
      color: "text-purple-600"
    },
    {
      title: "Replied",
      value: data.replied,
      icon: MessageSquare,
      color: "text-orange-600"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-medium">{stat.value}</p>
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Performance Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <CircularProgress 
                percentage={deliveryRate} 
                color="#10b981"
                size={140}
              >
                <div className="text-center">
                  <div className="text-2xl font-medium">{deliveryRate}%</div>
                  <div className="text-sm text-muted-foreground">Delivery</div>
                </div>
              </CircularProgress>
              <p className="text-sm text-muted-foreground mt-2">
                {data.delivered} of {data.totalSent} delivered
              </p>
            </div>

            <div className="text-center">
              <CircularProgress 
                percentage={readRate} 
                color="#8b5cf6"
                size={140}
              >
                <div className="text-center">
                  <div className="text-2xl font-medium">{readRate}%</div>
                  <div className="text-sm text-muted-foreground">Read</div>
                </div>
              </CircularProgress>
              <p className="text-sm text-muted-foreground mt-2">
                {data.read} of {data.totalSent} read
              </p>
            </div>

            <div className="text-center">
              <CircularProgress 
                percentage={responseRate} 
                color="#f59e0b"
                size={140}
              >
                <div className="text-center">
                  <div className="text-2xl font-medium">{responseRate}%</div>
                  <div className="text-sm text-muted-foreground">Response</div>
                </div>
              </CircularProgress>
              <p className="text-sm text-muted-foreground mt-2">
                {data.replied} of {data.totalSent} replied
              </p>
            </div>

            <div className="text-center">
              <CircularProgress 
                percentage={failureRate} 
                color="#ef4444"
                size={140}
              >
                <div className="text-center">
                  <div className="text-2xl font-medium">{failureRate}%</div>
                  <div className="text-sm text-muted-foreground">Failed</div>
                </div>
              </CircularProgress>
              <p className="text-sm text-muted-foreground mt-2">
                {data.failed} of {data.totalSent} failed
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}