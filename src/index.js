import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// PromotionSearchは後で作成
import PromotionSearch from './PromotionSearch';
import PriceUpdate from './PriceUpdate';
import MailCsv from './MailGet';
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/promotion-search" element={<PromotionSearch />} />
        <Route path="/price-update" element={<PriceUpdate />} />
        <Route path="/email-csv" element={<MailCsv />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
