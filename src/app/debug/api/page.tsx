"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Database,
  Server,
  Clock
} from 'lucide-react';
import managementApi from '@/lib/api/management';

export default function ApiDebugPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const testEndpoints = [
    {
      name: 'Health Check',
      method: () => managementApi.healthCheck(),
      description: 'Test basic API connectivity'
    },
    {
      name: 'Signature Configs',
      method: () => managementApi.listSignatureConfigs(),
      description: 'Test signature configurations endpoint'
    },
    {
      name: 'Signers List',
      method: () => managementApi.listSigners(),
      description: 'Test signers management endpoint'
    },
    {
      name: 'Document Configs',
      method: () => managementApi.listDocumentConfigs(),
      description: 'Test document configurations endpoint'
    }
  ];

  const runTest = async (test: any) => {
    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      console.log(`Testing: ${test.name}`);
      const result = await test.method();
      setResults({
        name: test.name,
        success: true,
        data: result
      });
    } catch (err: any) {
      console.error(`Test failed for ${test.name}:`, err);
      setError(`${test.name} failed: ${err.message || err}`);
      setResults({
        name: test.name,
        success: false,
        error: err
      });
    } finally {
      setIsLoading(false);
    }
  };

  const runAllTests = async () => {
    setIsLoading(true);
    setError(null);
    const testResults = [];

    for (const test of testEndpoints) {
      try {
        console.log(`Running test: ${test.name}`);
        const result = await test.method();
        testResults.push({
          name: test.name,
          success: true,
          data: result
        });
      } catch (err: any) {
        testResults.push({
          name: test.name,
          success: false,
          error: err.message || err
        });
      }
    }

    setResults(testResults);
    setIsLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">API Debug Console</h1>
          <p className="text-muted-foreground">
            Test Management API endpoints and debug connection issues
          </p>
        </div>

        <Button
          onClick={runAllTests}
          disabled={isLoading}
          className="gap-2"
        >
          {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
          Test All Endpoints
        </Button>
      </div>

      {/* API Configuration Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            API Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium">Base URL</p>
              <Badge variant="outline" className="font-mono">
                {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Environment</p>
              <Badge variant="secondary">
                {process.env.NODE_ENV || 'development'}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Timestamp</p>
              <Badge variant="outline" className="font-mono">
                <Clock className="h-3 w-3 mr-1" />
                {new Date().toLocaleTimeString()}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Individual Tests */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testEndpoints.map((test, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-lg">{test.name}</CardTitle>
              <CardDescription>{test.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => runTest(test)}
                disabled={isLoading}
                variant="outline"
                className="w-full"
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  'Test Endpoint'
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Results Display */}
      {results && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {Array.isArray(results) ? (
                <>
                  <Database className="h-5 w-5" />
                  All Tests Results
                </>
              ) : results.success ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  {results.name} - Success
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-500" />
                  {results.name} - Failed
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-lg overflow-auto text-sm">
              {JSON.stringify(results, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
