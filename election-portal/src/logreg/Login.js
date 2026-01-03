import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import './login.css';
import { useAuth } from '../context/AuthContext';

function Login(props) {
  const navigate = useNavigate();
  const location = useLocation();
  const infoMsg = location.state?.msg;     // message from ElectionDetails
  const returnTo = location.state?.from;
  const { login } = useAuth();

  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [userId, setUserId] = useState(null);

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    role: '',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [displayMessage, setDisplayMessage] = useState('');

  useEffect(() => {
    if (location.state && location.state.message) {
      setDisplayMessage(location.state.message);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    setErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));
  };

  const handleRoleChange = (event) => {
    setFormData((prevData) => ({ ...prevData, role: event.target.value }));
    setErrors((prevErrors) => ({ ...prevErrors, role: '' }));
    setOtpStep(false); setOtp(''); setUserId(null); 
  };

  const validateForm = () => {
    const newErrors = {};
    const { identifier, password, role } = formData;

    if (!identifier.trim()) {
      newErrors.identifier = 'Email / Pan Card No. is required.';
    }

   
    if (role === 'admin' && !password) {
      newErrors.password = 'Password is required.';
    }

    if (!role && !otpStep) {
      newErrors.role = 'Please select a role (Citizen or Administrator).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setDisplayMessage('');

    if (!otpStep) {
      if (validateForm()) {
        try {
      
          let loginEndpoint = '';
          if (formData.role === 'citizen') {
            loginEndpoint = '/api/auth/login/citizen';        // CHANGED
          } else if (formData.role === 'admin') {
            loginEndpoint = '/api/auth/login/admin';          // CHANGED
          } else {
            alert('Invalid role selected. Please refresh and try again.');
            return;
          }

          const response = await fetch(loginEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify({
              identifier: formData.identifier,
              password: formData.password,
              role: formData.role,
            }),
          });

          const data = await response.json().catch(() => ({}));

          if (response.ok) {
            if (formData.role === 'citizen') {
              alert(data.message || 'OTP sent to your email.');
              setUserId(data.userId);
              setOtpStep(true); // move to OTP step
            } else if (formData.role === 'admin') {
              alert(data.message || 'Login successful!');
              login(data.token, data.name, data.role);
              // Respect "returnTo" if provided  // CHANGED
              navigate(returnTo || '/admin-dashboard');
            }
          } else {
            alert(data.message || 'Login failed. Please check your credentials.');
          }
        } catch (error) {
          console.error('Network or server error during login:', error);
          alert('An unexpected error occurred. Please try again later.');
        }
      }
    } else {
      if (!otp) {
        alert('Please enter the OTP');
        return;
      }

      try {
        const response = await fetch('/api/auth/login/citizen/verify-otp', { // CHANGED (relative URL)
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            userId: userId,
            otp,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          alert(data.message || 'Login successful!');
          login(data.token, data.name, data.role);

          if (formData.role === 'citizen') {
            navigate(returnTo || '/');               // CHANGED: respect returnTo
          } else if (formData.role === 'admin') {
            navigate(returnTo || '/admin-dashboard'); // CHANGED
          }
        } else {
          alert(data.message || 'Invalid OTP.');
        }
      } catch (error) {
        console.error('Error verifying OTP:', error);
        alert('An unexpected error occurred. Please try again later.');
      }
    }
  };

  return (

    <div className='login-body'>
      <div className='login-conatiner'>
        <h2 className='titleabc'>Login Form</h2>

        {infoMsg && (
          <div style={{
            marginBottom: 12,
            color: '#b91c1c',
            background: '#fff7f7',
            border: '1px solid #fecaca',
            padding: '8px 12px',
            borderRadius: 8
          }}>
            {infoMsg}
          </div>
        )}

        {displayMessage && (
          <div
            style={{
              color: 'red',
              marginBottom: '15px',
              padding: '10px',
              border: '1px solid red',
              borderRadius: '5px',
              backgroundColor: '#ffecec',
            }}
          >
            {displayMessage}
          </div>
        )}
        {/* Back to Home */}
        <div className="max-w-md mx-auto mb-4">
          <Link
            to="/"
            className="inline-flex items-center px-3 py-2 rounded-md border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
            aria-label="Back to Home"
          >
            <span className="mr-2" aria-hidden>←</span>
            Back to Home
          </Link>
        </div>

        <form id='loginForm' onSubmit={handleSubmit}>
          {/* Email */}
          {!otpStep && (
            <div className='form-group'>
              <input
                type='text'
                id='identifier'
                name='identifier'
                placeholder=' '
                value={formData.identifier}
                onChange={handleChange}
                required
                className={errors.identifier ? 'is-invalid' : ''}
              />
              <label htmlFor='identifier'>Email / Pan Card No.</label>
              <FaEnvelope className='input-icon' />
            </div>
          )}

          {/* Password (admin only) */} {/* CHANGED: show only for admin */}
          {!otpStep && formData.role === 'admin' && (
            <div className='form-group'>
              <input
                type={showPassword ? 'text' : 'password'}
                name='password'
                id='password'
                placeholder=' '
                value={formData.password}
                onChange={handleChange}
                required
                className={errors.password ? 'is-invalid' : ''}
              />
              <label htmlFor='password'>Password</label>
              <FaLock className='input-icon' />
              <span className='toggle-password' onClick={togglePassword}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          )}

          {/* Role */}
          {!otpStep && (
            <div className='form-group'>
              <h3>Select Role:</h3>
              <label id='lab1'>
                <input
                  type='radio'
                  name='role'
                  value='citizen'
                  checked={formData.role === 'citizen'}
                  onChange={handleRoleChange}
                />
                Citizen
              </label>

              <label id='lab2'>
                <input
                  type='radio'
                  name='role'
                  value='admin'
                  checked={formData.role === 'admin'}
                  onChange={handleRoleChange}
                />
                Administrator
              </label>

              {errors.role && (
                <span
                  style={{
                    color: 'red',
                    fontSize: '0.85em',
                    display: 'block',
                    marginTop: '5px',
                  }}
                >
                  {errors.role}
                </span>
              )}
            </div>
          )}

          {/* OTP */}
          {otpStep && (
            <div className='form-group'>
              <input
                type='text'
                id='otp'
                name='otp'
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
              <label htmlFor='otp'>OTP</label>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
            {!otpStep ? (
              <button className='login-btn' type='submit' id='submit'>
                Login
              </button>
            ) : (
              <>
                <button className='login-btn' type='submit'>
                  Verify OTP
                </button>
                <button
                  type='button'
                  className='login-btn'
                  style={{ backgroundColor: 'gray' }}
                  onClick={() => {
                    setOtpStep(false);
                    setOtp('');
                  }}
                >
                  Back
                </button>
              </>
            )}
          </div>

          {!otpStep && (
            <div className='login-link'>
              <Link to='/register'>Register Here</Link>
              {/* <Link to='/forget'>Forget Password</Link> */}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

Login.propTypes = {};

export default Login;
