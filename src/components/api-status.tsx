"use client";

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import managementApi from '@/lib/api/management';

interface ApiStatusProps {
  className?: string;
}

export function ApiStatus({ className }: ApiStatusProps) {
  const [status, setStatus] = useState<'checking' | 'connected' | 'disconnected' | 'error'>('checking');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkApiConnection = async () => {
    setIsRefreshing(true);
    setStatus('checking');

    try {
      const isConnected = await managementApi.testConnection();
      setStatus(isConnected ? 'connected' : 'disconnected');
      setLastCheck(new Date());
    } catch (error) {
      console.error('API Status Check Error:', error);
      setStatus('error');
      setLastCheck(new Date());
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    checkApiConnection();

    // Check every 30 seconds
    const interval = setInterval(checkApiConnection, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          variant: 'default' as const,
          icon: <CheckCircle className="h-3 w-3" />,
          text: 'API Connected',
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'disconnected':
        return {
          variant: 'destructive' as const,
          icon: <XCircle className="h-3 w-3" />,
          text: 'API Disconnected',
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      case 'error':
        return {
          variant: 'destructive' as const,
          icon: <AlertCircle className="h-3 w-3" />,
          text: 'API Error',
          className: 'bg-orange-100 text-orange-800 border-orange-200'
        };
      case 'checking':
      default:
        return {
          variant: 'secondary' as const,
          icon: <RefreshCw className="h-3 w-3 animate-spin" />,
          text: 'Checking...',
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Badge className={`text-xs px-2 py-1 ${statusConfig.className}`}>
        {statusConfig.icon}
        <span className="ml-1">{statusConfig.text}</span>
      </Badge>

      {lastCheck && (
        <span className="text-xs text-muted-foreground">
          {lastCheck.toLocaleTimeString()}
        </span>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={checkApiConnection}
        disabled={isRefreshing}
        className="h-6 w-6 p-0"
      >
        <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
      </Button>
    </div>
  );
}
