import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { UnitsProvider } from './preferences/UnitsContext';
import './styles.css';
import './playback.css';

createRoot(document.getElementById('root')!).render(<StrictMode><UnitsProvider><App/></UnitsProvider></StrictMode>);
