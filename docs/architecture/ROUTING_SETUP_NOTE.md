# Routing Setup Required for Sharing System

## Overview
The sharing system (Task 23) has been fully implemented, but requires routing to be set up in the application to enable the public view page.

## Required Changes

### 1. Update `frontend/src/main.tsx`
Add React Router to the application:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

### 2. Update `frontend/src/App.tsx`
Add routing with the shared view route:

```tsx
import { Routes, Route } from 'react-router-dom';
import { SharedProjectView } from './components/shared';
// ... other imports

function App() {
  return (
    <Routes>
      {/* Main editor route */}
      <Route path="/" element={
        <MainLayout>
          {/* Your existing app content */}
        </MainLayout>
      } />
      
      {/* Public shared project view */}
      <Route path="/shared/:token" element={<SharedProjectView />} />
      
      {/* Add other routes as needed */}
      <Route path="/archive" element={<ProjectArchive />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
    </Routes>
  );
}

export default App;
```

## Share URL Format

Once routing is set up, shared projects will be accessible at:
```
https://your-domain.com/shared/ABC123XYZ789
```

Where `ABC123XYZ789` is the 12-character share token.

## Testing the Share Flow

1. **Create a Share**:
   - Open a project in the archive
   - Click the "Share" button
   - Click "Generate Shareable Link"
   - Copy the generated URL

2. **View Shared Project**:
   - Open the copied URL in a new browser window/incognito
   - The public view should load without requiring authentication
   - View count should increment

3. **Revoke Share**:
   - Return to the share modal
   - Click "Revoke Link"
   - Confirm revocation
   - The shared URL should now show an error

## Environment Variables

Make sure the following environment variable is set for proper URL generation:

```env
# Frontend .env
VITE_FRONTEND_URL=http://localhost:5173  # Development
# or
VITE_FRONTEND_URL=https://your-domain.com  # Production
```

The backend uses this to generate the full share URL in responses.

## Notes

- The `SharedProjectView` component is fully self-contained and doesn't require authentication
- It handles loading states, errors, and displays the project in read-only mode
- The component uses the existing API client which is already configured
- All TypeScript types are properly defined in `frontend/src/types/api.ts`
