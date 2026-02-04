import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; // <--- Import indispensable
import { Toaster } from 'react-hot-toast'; // Pour les notifications
import App from './App';
import './index.css';

// 1. Création du client React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Évite de recharger les données quand on change d'onglet
      retry: 1, // Réessaie 1 fois en cas d'erreur avant d'abandonner
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 2. On enveloppe TOUTE l'application avec le Provider */}
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {/* Le Toaster pour les notifications jolies */}
        <Toaster position="top-center" />
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);