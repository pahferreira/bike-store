import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CartWidget } from './CartWidget';
import './standalone-tokens.css';

const root = document.getElementById('root');
if (!root) throw new Error('Cart: #root element missing');

createRoot(root).render(
  <StrictMode>
    <CartWidget />
  </StrictMode>,
);
