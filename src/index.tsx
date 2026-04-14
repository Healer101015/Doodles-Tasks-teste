import React from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider, createTheme } from "@mantine/core";
import './styles/dark-mode.css';
import { PeepsGenerator } from "./components/App";
import { Provider } from "./utils/contextProvider";
import { AuthProvider } from "./utils/authContext";

import "rc-slider/assets/index.css";
import "./styles/index.css";
import "./styles/auth-taskboard.css";
import "@mantine/core/styles.css";

import { ThemeProvider } from './utils/themeContext';

createRoot(container).render(
    <React.StrictMode>
        <MantineProvider theme={theme}>
            <AuthProvider>
                <ThemeProvider>        {/* ← adicionar */}
                    <Provider>
                        <PeepsGenerator />
                    </Provider>
                </ThemeProvider>       {/* ← fechar */}
            </AuthProvider>
        </MantineProvider>
    </React.StrictMode>
);