// // election-portal/src/context/AuthContext.js

// import React, { createContext, useState, useEffect, useContext } from 'react';

// // Create the AuthContext
// const AuthContext = createContext(null);

// // AuthProvider component to wrap your application
// export const AuthProvider = ({ children }) => {
//     const [isAuthenticated, setIsAuthenticated] = useState(false);
//     const [user, setUser] = useState(null); // Stores { name, role }

//     useEffect(() => {
//         // Check localStorage on initial load to persist login state
//         const token = localStorage.getItem('authToken');
//         const storedUserName = localStorage.getItem('userName');
//         const storedUserRole = localStorage.getItem('userRole');

//         if (token && storedUserName && storedUserRole) {
//             // Basic check: In a real app, you'd verify the token with the backend
//             setIsAuthenticated(true);
//             setUser({ name: storedUserName, role: storedUserRole });
//         }
//     }, []);

//     const login = (token, name, role) => {
//         localStorage.setItem('authToken', token);
//         localStorage.setItem('userName', name);
//         localStorage.setItem('userRole', role);
//         setIsAuthenticated(true);
//         setUser({ name, role });
//     };

//     const logout = () => {
//         localStorage.removeItem('authToken');
//         localStorage.removeItem('userName');
//         localStorage.removeItem('userRole');
//         setIsAuthenticated(false);
//         setUser(null);
//     };

//     // Provide the authentication state and functions to children components
//     return (
//         <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
//             {children}
//         </AuthContext.Provider>
//     );
// };

// // Custom hook to use the AuthContext easily
// export const useAuth = () => {
//     return useContext(AuthContext);
// };




// election-portal/src/context/AuthContext.js (UPDATED for Auto-Logout on Token Expiration)

// import React, { createContext, useState, useEffect, useContext, useRef } from 'react'; // <-- Import useRef
// import { jwtDecode } from 'jwt-decode'; // <-- Import jwtDecode
// import { useNavigate } from 'react-router-dom';
// // Create the AuthContext
// const AuthContext = createContext(null);

// // AuthProvider component to wrap your application
// export const AuthProvider = ({ children }) => {
//     const [isAuthenticated, setIsAuthenticated] = useState(false);
//     const [user, setUser] = useState(null); // Stores { name, role }
//     const logoutTimerRef = useRef(null); // Ref to store the logout timer ID
//     const navigate = useNavigate();
//     // Function to set the auto-logout timer
//     const setLogoutTimer = (expirationTime) => {
//         // Calculate remaining time until expiration (in milliseconds)
//         const currentTime = Date.now();
//         const timeUntilLogout = expirationTime * 1000 - currentTime; // Convert expiration to ms

//         // Clear any existing timer
//         if (logoutTimerRef.current) {
//             clearTimeout(logoutTimerRef.current);
//         }

//         if (timeUntilLogout > 0) {
//             // Set a timer to log out when the token expires
//             // Add a small buffer (e.g., 5 seconds) before actual expiration
//             const buffer = 5 * 1000; // 5 seconds
//             logoutTimerRef.current = setTimeout(() => {
//                 console.log('Token expired, logging out automatically.');
//                 logout(); // Call the logout function
//             }, timeUntilLogout - buffer); // Log out slightly before actual expiration
//         } else {
//             // Token is already expired or invalid, log out immediately
//             console.log('Found expired token or invalid time, logging out immediately.');
//             logout();
//         }
//     };

//     // Logout function (now also clears the timer)
//     const logout = (paramMessage = null) => {
//         localStorage.removeItem('authToken');
//         localStorage.removeItem('userName');
//         localStorage.removeItem('userRole');
//         setIsAuthenticated(false);
//         setUser(null);
//         if (logoutTimerRef.current) {
//             clearTimeout(logoutTimerRef.current); // Clear timer on manual logout
//             logoutTimerRef.current = null;
//         }
//         console.log('User logged out.');
//         navigate('/login', { state: { message: paramMessage } });
//     };

//     // Login function (now sets the auto-logout timer)
//     const login = (token, name, role) => {
//         localStorage.setItem('authToken', token);
//         localStorage.setItem('userName', name);
//         localStorage.setItem('userRole', role);
//         setIsAuthenticated(true);
//         setUser({ name, role });

//         try {
//             const decodedToken = jwtDecode(token);
//             if (decodedToken.exp) {
//                 setLogoutTimer(decodedToken.exp); // Set timer based on JWT 'exp' claim
//             } else {
//                 console.warn("JWT token does not contain an 'exp' claim.");
//             }
//         } catch (error) {
//             console.error("Error decoding JWT or invalid token:", error);
//             logout('Invalid or malformed token. Please log in again.'); // Log out if token is malformed
//         }
//     };

//     useEffect(() => {
//         // Check localStorage on initial load to persist login state
//         const token = localStorage.getItem('authToken');
//         const storedUserName = localStorage.getItem('userName');
//         const storedUserRole = localStorage.getItem('userRole');

//         if (token && storedUserName && storedUserRole) {
//             try {
//                 const decodedToken = jwtDecode(token);
//                 // Check if token is already expired
//                 if (decodedToken.exp * 1000 < Date.now()) {
//                     console.log('Expired token found on load, logging out.');
//                     logout(); // Token expired, log out immediately
//                 } else {
//                     // Token is still valid, set authentication state and timer
//                     setIsAuthenticated(true);
//                     setUser({ name: storedUserName, role: storedUserRole });
//                     setLogoutTimer(decodedToken.exp);
//                 }
//             } catch (error) {
//                 console.error("Invalid token found in localStorage:", error);
//                 logout('Corrupted session. Please log in again.'); // Log out if token in storage is invalid
//             }
//         } else {
//              // No token or partial data, ensure logged out state
//              logout(null); // Clears any partial data and timers
//         }

//         // Cleanup function for useEffect (clears timer on component unmount)
//         return () => {
//             if (logoutTimerRef.current) {
//                 clearTimeout(logoutTimerRef.current);
//                 logoutTimerRef.current = null;
//             }
//         };
//     }, []); // Empty dependency array means this runs once on mount and cleans up on unmount


//     return (
//         <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
//             {children}
//         </AuthContext.Provider>
//     );
// };

// // Custom hook to use the AuthContext easily
// export const useAuth = () => {
//     return useContext(AuthContext);
// };









// election-portal/src/context/AuthContext.js (UPDATED: Corrected initial load behavior)

import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const logoutTimerRef = useRef(null);
    const navigate = useNavigate();

    // Helper function to clear authentication state and localStorage
    const clearAuthState = () => {
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('userName');
        sessionStorage.removeItem('userRole');
        setIsAuthenticated(false);
        setUser(null);
        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current);
            logoutTimerRef.current = null;
        }
    };

    // Logout function: Clears state and optionally navigates with a message
    // It is now called internally by setLogoutTimer, or directly by Header for manual logout.
    const logout = (paramMessage = null, shouldNavigate = true) => { // <-- NEW: Added shouldNavigate param
        clearAuthState(); // Clear state and localStorage

        if (shouldNavigate) { // Only navigate if explicitly told to
            navigate('/login', { state: { message: paramMessage } });
        }
        console.log('User logged out.');
    };

    // Function to set the auto-logout timer
    const setLogoutTimer = (expirationTime) => {
       const currentTime = Date.now(); // Current time in milliseconds
        // expirationTime is in seconds (JWT 'exp' claim), convert to milliseconds
        const actualExpirationTimeMs = expirationTime * 1000;
        const timeUntilLogout = actualExpirationTimeMs - currentTime;

        const buffer = 5 * 1000; // 5 seconds buffer

        console.log('setLogoutTimer: Expiration (ms):', actualExpirationTimeMs); // Debug log
        console.log('setLogoutTimer: Current Time (ms):', currentTime);       // Debug log
        console.log('setLogoutTimer: Time Until Logout (ms):', timeUntilLogout); // Debug log
        console.log('setLogoutTimer: Delay for setTimeout (ms):', timeUntilLogout - buffer); // Debug log


        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current);
        }

        if (timeUntilLogout > 0) {
            const buffer = 5 * 1000; // 5 seconds buffer
            logoutTimerRef.current = setTimeout(() => {
                console.log('Token expired, logging out automatically.');
                // IMPORTANT: Automatically navigate to login page with message
                logout('Your session has expired. Please log in again.', true); // Pass true for navigation
            }, timeUntilLogout - buffer);
        } else {
            console.log('Found expired token or invalid time, logging out immediately.');
            logout('Your session has expired. Please log in again.', true); // Pass true for navigation
        }
    };

    // Login function
    const login = (token, name, role) => {
        sessionStorage.setItem('authToken', token);
        sessionStorage.setItem('userName', name);
        sessionStorage.setItem('userRole', role);
        setIsAuthenticated(true);
        setUser({ name, role });

        try {
            const decodedToken = jwtDecode(token);
            if (decodedToken.exp) {
                setLogoutTimer(decodedToken.exp);
            } else {
                console.warn("JWT token does not contain an 'exp' claim.");
            }
        } catch (error) {
            console.error("Error decoding JWT or invalid token:", error);
            logout('Invalid or malformed token. Please log in again.', true); // Pass true for navigation
        }
    };

    // useEffect: Runs once on component mount to check persisted login state
    useEffect(() => {
        const token = sessionStorage.getItem('authToken');
        const storedUserName = sessionStorage.getItem('userName');
        const storedUserRole = sessionStorage.getItem('userRole');

        if (token && storedUserName && storedUserRole) {
            try {
                const decodedToken = jwtDecode(token);
                if (decodedToken.exp * 1000 < Date.now()) {
                    console.log('Expired token found on load, logging out.');
                    // IMPORTANT: Logout with message and navigate
                    logout('Your previous session expired. Please log in again.', true);
                } else {
                    // Token is still valid, set authentication state and timer
                    setIsAuthenticated(true);
                    setUser({ name: storedUserName, role: storedUserRole });
                    setLogoutTimer(decodedToken.exp);
                }
            } catch (error) {
                console.error("Invalid token found in localStorage:", error);
                // IMPORTANT: Logout with message and navigate
                logout('Corrupted session. Please log in again.', true);
            }
        } else {
            // IMPORTANT: If no token (fresh visit), just clear state. DO NOT navigate here.
            clearAuthState(); // Just ensure state is clean
            // No navigation occurs if user is genuinely not logged in on first visit
        }

        // Cleanup function for useEffect
        return () => {
            if (logoutTimerRef.current) {
                clearTimeout(logoutTimerRef.current);
                logoutTimerRef.current = null;
            }
        };
    }, []); // Empty dependency array means this runs once on mount and cleans up on unmount


    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};