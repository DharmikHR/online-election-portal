import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css'; // Your global styles

import CandidateListPage from './Candidates/CandidateListPage';

import ElectionList from '../src/Elections/ElectionList';
import VotePage from '../src/Elections/VotePage';
import ResultsPage from '../src/Elections/ResultsPage';
// Import your global state provider
import { AuthProvider, useAuth } from './context/AuthContext';

// Import the NEW animated homepage components
import Header from "./Homepage/Header";
import Body from "./Homepage/Body";
import Footer from './Homepage/Footer';
import ResultsPages from "./Homepage/ResultsPage"; // add
import ElectionDetails from './Elections/ElectionDetails';
import HowToVote from './Howtovote/HowToVote';

// Import your other pages
import Login from './logreg/Login';
import Registration from './logreg/Registration';
import Admindashboard from './adminpage/Admindashboard';

// This wrapper component handles the logic for showing/hiding the header
function AppWrapper() {
    const location = useLocation();
    const { isAuthenticated, user, logout } = useAuth();
    // Define the routes where the main header and footer should be hidden
    const hideLayoutOnRoutes = ['/login', '/register', '/admin-dashboard'];
    const showLayout = !hideLayoutOnRoutes.includes(location.pathname);
    const hideFooter = /^\/elections\/[^/]+\/vote$/.test(location.pathname);
    return (
        <>
            {showLayout && <Header isAuthenticated={isAuthenticated}
                user={user}
                logout={logout} />}

            <Routes>
                {/* The root path now renders your new animated Body */}
                <Route path="/" element={<Body />} />

                {/* Other pages */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Registration />} />
                <Route path="/admin-dashboard" element={<Admindashboard />} />
                <Route path="/how-to-vote" element={<HowToVote />} />
                <Route path="/elections/:id" element={<ElectionDetails />} />
                <Route path="/elections/:id/vote" element={<VotePage />} />
                <Route path="/elections/:id/results" element={<ResultsPage />} />
                <Route path="/candidates" element={<CandidateListPage />} />
                <Route path="/results" element={<ResultsPages />} />
                <Route path="/results/:id" element={<ResultsPages />} />
                {/* You can add more routes for About, Contact, etc. later */}
            </Routes>

            {showLayout && <Footer />}
        </>
    );
}

// The main App component sets up the necessary providers
function App() {
    return (
        <Router>
            <AuthProvider>
                <AppWrapper />
            </AuthProvider>
        </Router>
    );
}

export default App;