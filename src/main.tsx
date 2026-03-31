import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { DatesProvider } from '@mantine/dates';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import 'dayjs/locale/ru';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <MantineProvider defaultColorScheme="light">
            <DatesProvider settings={{ locale: 'ru', firstDayOfWeek: 1 }}>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </DatesProvider>
        </MantineProvider>
    </React.StrictMode>
);