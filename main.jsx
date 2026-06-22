import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <DndProvider backend={HTML5Backend}>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'rgba(15, 23, 42, 0.85)',
              color: '#e2e8f0',
              border: '1px solid rgba(148,163,184,0.18)',
              backdropFilter: 'blur(12px)',
              borderRadius: '14px',
              fontSize: '14px',
            },
          }}
        />
      </DndProvider>
    </BrowserRouter>
  </React.StrictMode>
);
