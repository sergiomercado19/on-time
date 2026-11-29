import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { syncAppHeight } from './utils/appHeight';
import { setupPersistentStorage } from './utils/persistentStorage';
import './styles/variables.css';
import './styles/global.css';

syncAppHeight();
setupPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
