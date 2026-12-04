import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Catalog } from './Catalog';
import './standalone-tokens.css';

const root = document.getElementById('root');
if (!root) throw new Error('Catalog: #root element missing');

createRoot(root).render(
  <StrictMode>
    <Catalog />
  </StrictMode>,
);
