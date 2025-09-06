# Streaming Search Implementation

This document describes the streaming search implementation that provides real-time content delivery with smooth typing animation and better user experience.

## Overview

The streaming implementation replaces the traditional "wait for complete response" approach with real-time content delivery. Users can see answers being generated word-by-word, providing immediate feedback and a more engaging experience.

## Architecture

### 1. API Route (`/api/global_search_streaming/stream`)

- **Method**: POST
- **Content-Type**: application/json
- **Response**: text/event-stream (Server-Sent Events)

The API route handles:
- Receiving search parameters
- Sending metadata events
- Streaming content chunks
- Error handling
- Completion signals

### 2. Custom Hook (`useStreamingSearch`)

Manages streaming state and provides:
- `isStreaming`: Current streaming status
- `streamedContent`: Accumulated content
- `metadata`: Search metadata
- `error`: Error state
- `startStreaming()`: Initiate streaming
- `stopStreaming()`: Stop streaming
- `retry()`: Retry failed streams

### 3. Streaming Results Display Component

Renders streaming content with:
- Real-time typing animation
- Progress indicators
- Error handling with retry
- Source reference parsing
- Markdown formatting

## Event Types

### Metadata Event
```json
{
  "type": "metadata",
  "data": {
    "search_query": "user query",
    "parameters": {...},
    "debug_mode": false,
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### Content Event
```json
{
  "type": "content",
  "data": "chunk of text content"
}
```

### Done Event
```json
{
  "type": "done",
  "data": {
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### Error Event
```json
{
  "type": "error",
  "data": {
    "message": "Error description",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Features

### 1. Real-time Streaming
- Content appears as it's generated
- No waiting for complete responses
- Immediate user feedback

### 2. Smooth Typing Animation
- Debounced updates (50ms)
- requestAnimationFrame for smooth rendering
- Typing cursor effect during streaming

### 3. Error Handling
- Connection error detection
- Graceful fallback messages
- Retry functionality
- User-friendly error display

### 4. Performance Optimizations
- Debounced content updates
- Efficient DOM updates
- Memory leak prevention
- Cleanup on unmount

### 5. User Experience
- Progress indicators
- Streaming status badges
- Stop/retry controls
- Responsive design

## Usage

### Basic Implementation

```tsx
import { useStreamingSearch } from '@/hooks/use-streaming-search'

function SearchComponent() {
  const {
    isStreaming,
    streamedContent,
    startStreaming,
    stopStreaming
  } = useStreamingSearch()

  const handleSearch = (query: string) => {
    startStreaming(query, false, {
      top_k: 10,
      max_characters: 10000,
      num_expansion: 3,
      similarity_threshold: 0.35,
      system_prompt: ""
    })
  }

  return (
    <div>
      <button onClick={() => handleSearch("test query")}>
        Search
      </button>
      {isStreaming && (
        <button onClick={stopStreaming}>Stop</button>
      )}
      <div>{streamedContent}</div>
    </div>
  )
}
```

### Toggle Between Streaming and Traditional

```tsx
const [useStreaming, setUseStreaming] = useState(true)

const handleSearch = async (query: string) => {
  if (useStreaming) {
    startStreaming(query, debug, parameters)
  } else {
    // Traditional search implementation
    const results = await performSearch(query, debug, parameters)
    setResults(results)
  }
}
```

## Configuration

### Environment Variables

```env
NEXT_PUBLIC_PROJ_ENV=local  # Points to local backend
NEXT_PUBLIC_PROJ_ENV=production  # Points to production backend
```

### Backend API Endpoint

The streaming implementation expects your backend to provide:
- Server-Sent Events (SSE) format
- Content chunks in the specified event format
- Proper error handling
- Completion signals

## Testing

### Test Page

Visit `/test-streaming` to test the streaming functionality:
- Enter search queries
- Watch real-time streaming
- Test error scenarios
- Verify retry functionality

### Demo Mode

The current implementation includes a demo mode that:
- Simulates streaming responses
- Demonstrates typing animation
- Shows error handling
- Provides fallback content

## Production Deployment

### 1. Backend Integration

Replace the demo streaming with your actual backend:
- Update API endpoints
- Handle real streaming responses
- Implement proper error handling
- Add authentication if required

### 2. Performance Monitoring

Monitor:
- Streaming response times
- Error rates
- User engagement metrics
- Performance bottlenecks

### 3. Fallback Strategy

Implement fallbacks for:
- Network failures
- Backend unavailability
- Browser compatibility issues
- Mobile network limitations

## Browser Support

- **Modern Browsers**: Full support with EventSource
- **Mobile**: Compatible with mobile browsers
- **Fallback**: Graceful degradation for older browsers

## Security Considerations

- Validate all incoming data
- Sanitize HTML content
- Rate limiting for streaming requests
- CORS configuration
- Authentication/authorization

## Troubleshooting

### Common Issues

1. **Streaming not starting**
   - Check API endpoint configuration
   - Verify CORS settings
   - Check browser console for errors

2. **Content not updating**
   - Verify event format
   - Check for JavaScript errors
   - Ensure proper cleanup

3. **Performance issues**
   - Reduce update frequency
   - Implement virtual scrolling for large content
   - Optimize DOM updates

### Debug Mode

Enable debug mode to see:
- Event flow
- API responses
- Error details
- Performance metrics

## Future Enhancements

- **Virtual Scrolling**: For very long content
- **Content Caching**: Cache completed streams
- **Offline Support**: Service worker integration
- **Real-time Collaboration**: Multiple user streaming
- **Advanced Animations**: More sophisticated typing effects
- **Accessibility**: Screen reader support
- **Internationalization**: Multi-language support

## Conclusion

The streaming implementation provides a significant improvement in user experience by delivering content in real-time. The modular architecture makes it easy to integrate with existing systems while providing robust error handling and performance optimizations.

For production use, ensure proper backend integration, monitoring, and fallback strategies are in place.
