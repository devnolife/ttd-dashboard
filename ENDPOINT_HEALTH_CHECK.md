# API Endpoint Health Check Implementation

## Overview
This implementation adds comprehensive API endpoint health checking to prevent "Failed to load documents" errors by validating server availability before making API requests.

## Features Added

### 1. **Health Check Function**
- `checkApiHealth()`: Validates API server status before document loading
- Checks API status, database connectivity, and service availability
- Returns boolean indicating overall system health

### 2. **Enhanced Error Handling**
- More specific error messages based on failure type
- Visual API status indicator in the header
- Detailed error display with health status information

### 3. **User Interface Improvements**
- 🟢 Green badge: API Online
- 🔴 Red badge: API Offline
- Enhanced error display with retry options
- Loading states for refresh operations

### 4. **Development Tools**
- Console logging for health check results
- Manual testing function: `window.testApiHealth()`
- Detailed error categorization

## How It Works

1. **Before Loading Documents**: The system first calls `checkApiHealth()`
2. **Health Check**: Validates `/health` endpoint response
3. **Status Validation**: Checks `status`, `database`, and `services` fields
4. **Error Prevention**: Only proceeds with document loading if API is healthy
5. **User Feedback**: Shows clear status indicators and actionable error messages

## API Health Check Response Format
```typescript
interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version?: string;
  database?: 'connected' | 'disconnected';
  services?: Record<string, 'up' | 'down'>;
}
```

## Error Messages

### Indonesian (User-Facing)
- **API Offline**: "Server tidak dapat diakses. Silakan periksa koneksi atau hubungi administrator."
- **Network Error**: "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
- **General Error**: "Gagal memuat dokumen: [specific error message]"

### Console Logs (Development)
- Health check requests and responses
- Detailed API status information
- Error categorization and debugging info

## Testing

### Manual Testing (Development Mode)
1. Open browser console
2. Run: `window.testApiHealth()`
3. Check console output and toast notification

### Automatic Testing
The health check runs automatically before each document load attempt.

## Usage

### Normal Operation
- Health check runs transparently
- Documents load normally if API is healthy
- Clear error messages if API is unavailable

### Error Recovery
- Click "Coba Lagi" button to retry with health check
- Click "Refresh" button in header to reload with status reset
- Use "Tutup" button to dismiss error and clear status

## Benefits

1. **Proactive Error Prevention**: Catches server issues before attempting data requests
2. **Better User Experience**: Clear status indicators and helpful error messages
3. **Improved Debugging**: Detailed logging and status information
4. **Graceful Degradation**: Proper error handling with recovery options
5. **Development Friendly**: Built-in testing and debugging tools

## Implementation Details

### State Management
- `apiHealthy`: Boolean or null indicating API health status
- Enhanced error state with specific error categorization
- Loading states with proper UI feedback

### Error Categories
1. **API Health Failures**: Server offline or unhealthy
2. **Network Errors**: Connection issues
3. **Data Errors**: API available but request failed

### Retry Logic
- Health status reset on retry attempts
- Fresh health check on each retry
- Proper loading state management

## Configuration

The health check uses the same base URL as other API calls:
- Default: `http://localhost:8080/api`
- Configurable via `NEXT_PUBLIC_API_URL` environment variable
- Health endpoint: `${baseURL}/health`

## Future Enhancements

1. **Health Check Caching**: Avoid redundant health checks
2. **Background Health Monitoring**: Periodic health status updates
3. **Offline Mode Detection**: Handle network connectivity issues
4. **Health Metrics Dashboard**: Visual monitoring interface
5. **Automatic Retry Logic**: Smart retry with exponential backoff
