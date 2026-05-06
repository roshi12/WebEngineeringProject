import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'; // 1. Import Toaster

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 2. Add Toaster here */}
    <Toaster position="top-center" reverseOrder={false} />
    <App />
  </React.StrictMode>,
);