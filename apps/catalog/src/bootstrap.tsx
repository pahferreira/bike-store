// Standalone page for the Catalog team. In the store, the Shell mounts `Catalog`
// and provides the design tokens; here the page loads its own stand-in tokens.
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
