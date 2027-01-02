import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import '@fontsource-variable/inter';
import '@fontsource-variable/playfair-display';

import './index.css';

import App from './App';
import { ThemeProvider, useTheme } from './app/ThemeProvider';
import { AuthProvider } from './context/AuthContext';
import { queryClient } from './lib/queryClient';

function AppToaster() {
  const { resolved } = useTheme();

  return (
    <Toaster
      theme={resolved}
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            '!bg-surface !text-fg !border-line !shadow-card',
          description: '!text-muted',
        },
      }}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <App />
            <AppToaster />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);