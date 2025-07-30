import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Login';
import Home from './pages/Home';

import './styles/Main.css';

const App: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="app-container">
            <Navbar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <Routes>
                <Route path="/" element={<Home isSidebarOpen={isSidebarOpen} />} />
                <Route path="/login" element={<Login />} />
            </Routes>

            <Footer />
        </div>
    );
};

export default App;
