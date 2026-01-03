




import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
    FaCalendarAlt,
    FaEnvelope,
    FaUser,
    FaVenusMars,
    FaMapMarkedAlt,
    FaPhone,
    FaLock,
    FaEyeSlash,
    FaEye,
    FaMapMarkerAlt,
    FaCreditCard,
} from 'react-icons/fa';
import './registration.css';

function Registration(props) {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        first_name: '',
        middle_name: '',
        last_name: '',
        gender: '',
        birth_date: '',
        address: '',
        phone: '',
        email: '',
        aadharno: '',
        panno: '',
        password: '',
        confirm_password: '',
        birth_place: '',
        nickname: '',
    });

    const [errors, setErrors] = useState({});

    const [showPassword1, setShowPassword1] = useState(false);
    const [showPassword2, setShowPassword2] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        // Clear error for the field as user types
        setErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));
    };

    const validateForm = () => {
        const newErrors = {};
        const {
            first_name,
            middle_name,
            last_name,
            gender,
            birth_date,
            address,
            phone,
            email,
            aadharno,
            panno,
            password,
            confirm_password,
            birth_place,
            nickname,
        } = formData;

        // Validation patterns
        const namePattern = /^[A-Za-z]+$/; // Only letters
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/;
        const phoneRegex = /^\d{10}$/;
        const aadhaarPattern = /^\d{12}$/;
        const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

        // --- First Name Validation ---
        if (!first_name.trim()) {
            newErrors.first_name = 'First name is required.';
        } else if (!namePattern.test(first_name.trim())) {
            newErrors.first_name = 'First name should contain only letters.';
        }

        // --- Middle Name Validation ---
        if (middle_name.trim()) {
            if (!namePattern.test(middle_name.trim())) {
                newErrors.middle_name = 'Middle name should contain only letters.';
            }
        }

        // --- Last Name Validation ---
        if (!last_name.trim()) {
            newErrors.last_name = 'Last name is required.';
        } else if (!namePattern.test(last_name.trim())) {
            newErrors.last_name = 'Last name should contain only letters.';
        }

        // --- Gender Validation ---
        if (!gender) newErrors.gender = 'Please select a gender.';

        // --- Birth Date Validation ---
        if (!birth_date) newErrors.birth_date = 'Birth date is required.';

        // --- Address Validation ---
        if (!address.trim()) newErrors.address = 'Address is required.';
        else if (address.trim().length < 5) newErrors.address = 'Address is too short.';

        // --- Phone Number Validation ---
        if (!phone.trim()) newErrors.phone = 'Phone number is required.';
        else if (!phoneRegex.test(phone.trim())) newErrors.phone = 'Please enter a valid 10-digit phone number.';

        // --- Email ID Validation ---
        if (!email.trim()) newErrors.email = 'Email is required.';
        else if (!emailPattern.test(email.trim())) newErrors.email = 'Invalid email format.';

        // --- Aadhaar Card No. Validation ---
        if (!aadharno.trim()) newErrors.aadharno = 'Aadhaar Card number is required.';
        else if (!aadhaarPattern.test(aadharno.trim())) newErrors.aadharno = 'Aadhaar Card number must be 12 digits.';

        // --- PAN Card No. Validation ---
        if (!panno.trim()) newErrors.panno = 'PAN Card number is required.';
        else if (!panPattern.test(panno.trim().toUpperCase())) newErrors.panno = 'Invalid PAN Card format.';

        // --- Password Validation ---
        if (!password) newErrors.password = 'Password is required.';
        else if (!passwordPattern.test(password)) {
            newErrors.password =
                'Password must be at least 8 characters long and include a letter, number, and special character.';
        }

        // --- Confirm Password Validation ---
        if (!confirm_password) newErrors.confirm_password = 'Confirm Password is required.';
        else if (password !== confirm_password) {
            newErrors.confirm_password = 'Passwords do not match.';
        }

        // --- Birth Place Validation (from recovery questions) ---
        if (!birth_place.trim()) newErrors.birth_place = 'Birth place is required for recovery.';
        else if (!namePattern.test(birth_place.trim())) newErrors.birth_place = 'Birth place should contain only letters.';

        // --- Nickname Validation (from recovery questions) ---
        if (!nickname.trim()) newErrors.nickname = 'Nickname is required for recovery.';
        else if (!namePattern.test(nickname.trim())) newErrors.nickname = 'Nickname should contain only letters.';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (validateForm()) {
            // Form is valid, proceed with submission
            try {
                const { confirm_password, ...dataToSend } = formData;

                const response = await fetch('http://localhost:5000/api/auth/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(dataToSend),
                });

                const data = await response.json();

                if (response.ok) {
                    alert('Registration request send succesfully!');
                    setFormData({
                        first_name: '', middle_name: '', last_name: '', gender: '', birth_date: '', address: '',
                        phone: '', email: '', aadharno: '', panno: '', password: '', confirm_password: '',
                        birth_place: '', nickname: '',
                    });
                    navigate('/');
                } else {
                    alert(data.message || 'Registration failed.');
                }
            } catch (error) {
                console.error('Error during registration:', error);
                alert('Something went wrong. Please try again later.');
            }
        } else {
            // Form is invalid, show an alert with all error messages
            const errorMessages = Object.values(errors).filter(msg => msg).join('\n');
            if (errorMessages) {
                alert('Please correct the following errors:\n\n' + errorMessages);
            } else {
                alert('Please fill in all required fields correctly.');
            }
        }
    };

    return (
        <div className='regs-body'>
            <div className='regs-conatiner'>
                <h2 className='titleabc'>Registration Form</h2>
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
                
                <form id='regisntrationForm' onSubmit={handleSubmit}>
                    {/* First Name */}
                    <div className='form-group'>
                        <input
                            type='text'
                            id='first_name'
                            name='first_name'
                            placeholder=' '
                            value={formData.first_name}
                            onChange={handleChange}
                            required
                            className={errors.first_name ? 'is-invalid' : ''}
                        />
                        <label htmlFor='first_name'>First Name</label>
                        <FaUser className='input-icon' />
                    </div>

                    {/* Middle Name */}
                    <div className='form-group'>
                        <input
                            type='text'
                            id='middle_name'
                            name='middle_name'
                            placeholder=' '
                            value={formData.middle_name}
                            onChange={handleChange}
                            className={errors.middle_name ? 'is-invalid' : ''}
                        />
                        <label htmlFor='middle_name'>Middle Name</label>
                        <FaUser className='input-icon' />
                    </div>

                    {/* Last Name */}
                    <div className='form-group'>
                        <input
                            type='text'
                            id='last_name'
                            name='last_name'
                            placeholder=' '
                            value={formData.last_name}
                            onChange={handleChange}
                            required
                            className={errors.last_name ? 'is-invalid' : ''}
                        />
                        <label htmlFor='last_name'>Last Name</label>
                        <FaUser className='input-icon' />
                    </div>

                    {/* Gender */}
                    <div className='form-group'>
                        <label htmlFor='gender' className='gender-label'>
                            Gender:
                        </label>
                        <FaVenusMars className='input-icon' />
                        <select
                            id='gender'
                            name='gender'
                            value={formData.gender}
                            onChange={handleChange}
                            required
                            className={errors.gender ? 'is-invalid' : ''}
                        >
                            <option value='' disabled>
                            </option>
                            <option className='op' value='male'>Male</option>
                            <option value='female'>Female</option>
                            <option value='other'>Other</option>
                        </select>
                    </div>

                    {/* Birth Date */}
                    <div className='form-group'>
                        <input
                            type='date'
                            id='birth_date'
                            name='birth_date'
                            placeholder=' '
                            value={formData.birth_date}
                            onChange={handleChange}
                            required
                            className={errors.birth_date ? 'is-invalid' : ''}
                        />
                        <label htmlFor='birth_date'>Birth Date</label>
                        <FaCalendarAlt className='input-icon' />
                    </div>

                    {/* Address */}
                    <div className='form-group'>
                        <textarea
                            id='address'
                            name='address'
                            placeholder=' '
                            value={formData.address}
                            onChange={handleChange}
                            required
                            className={errors.address ? 'is-invalid' : ''}
                        ></textarea>
                        <label htmlFor='address'>Address</label>
                        <FaMapMarkedAlt className='input-icon' />
                    </div>

                    {/* Phone Number */}
                    <div className='form-group'>
                        <input
                            type='tel'
                            id='phone'
                            name='phone'
                            placeholder=' '
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className={errors.phone ? 'is-invalid' : ''}
                        />
                        <label htmlFor='phone'>Phone Number</label>
                        <FaPhone className='input-icon phone' />
                    </div>

                    {/* Email ID */}
                    <div className='form-group'>
                        <input
                            type='email'
                            id='email'
                            name='email'
                            placeholder=' '
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className={errors.email ? 'is-invalid' : ''}
                        />
                        <label htmlFor='email'>Email ID</label>
                        <FaEnvelope className='input-icon' />
                    </div>

                    {/* Aadhaar Card No. */}
                    <div className='form-group'>
                        <input
                            type='text'
                            id='aadharno'
                            name='aadharno'
                            placeholder=' '
                            value={formData.aadharno}
                            onChange={handleChange}
                            required
                            className={errors.aadharno ? 'is-invalid' : ''}
                        />
                        <label htmlFor='aadharno'>Aadhaar Card No.</label>
                        <FaCreditCard className='input-icon' />
                    </div>

                    {/* Pan Card No. */}
                    <div className='form-group'>
                        <input
                            type='text'
                            id='panno'
                            name='panno'
                            placeholder=' '
                            value={formData.panno}
                            onChange={handleChange}
                            required
                            className={errors.panno ? 'is-invalid' : ''}
                        />
                        <label htmlFor='panno'>PAN Card No.</label>
                        <FaCreditCard className='input-icon' />
                    </div>

                    {/* Password */}
                    <div className='form-group'>
                        <input
                            type={showPassword1 ? 'text' : 'password'}
                            id='password'
                            name='password'
                            placeholder=' '
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className={errors.password ? 'is-invalid' : ''}
                        />
                        <label htmlFor='password'>Password</label>
                        <FaLock className='input-icon' />
                        <span className='toggle-password' onClick={() => setShowPassword1(!showPassword1)}>
                            {showPassword1 ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>

                    {/* Confirm Password */}
                    <div className='form-group'>
                        <input
                            type={showPassword2 ? 'text' : 'password'}
                            id='confirm_password'
                            name='confirm_password'
                            placeholder=' '
                            value={formData.confirm_password}
                            onChange={handleChange}
                            required
                            className={errors.confirm_password ? 'is-invalid' : ''}
                        />
                        <label htmlFor='confirm_password'>Confirm Password</label>
                        <FaLock className='input-icon' />
                        <span className='toggle-password' onClick={() => setShowPassword2(!showPassword2)}>
                            {showPassword2 ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>

                    {/* Password Recovery Questions */}
                    <fieldset className='filld'>
                        <legend style={{ color: 'black', fontWeight: 'bold' }}>Password Recovery Questions</legend>

                        <div className='form-group'>
                            <input
                                type='text'
                                id='birth_place'
                                name='birth_place'
                                placeholder=' '
                                value={formData.birth_place}
                                onChange={handleChange}
                                required
                                className={errors.birth_place ? 'is-invalid' : ''}
                            />
                            <label htmlFor='birth_place'>What is your Birth place?</label>
                            <FaMapMarkerAlt className='input-icon' />
                        </div>

                        <div className='form-group'>
                            <input
                                type='text'
                                id='nickname'
                                name='nickname'
                                placeholder=' '
                                value={formData.nickname}
                                onChange={handleChange}
                                required
                                className={errors.nickname ? 'is-invalid' : ''}
                            />
                            <label htmlFor='nickname'>What is your Nick Name?</label>
                            <FaUser className='input-icon' />
                        </div>
                    </fieldset>

                    <button className='regs-btn' type='submit' id='submit'>
                        Register
                    </button>

                    <div className='login-link'>
                        <Link to='/login'>LOGIN here</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

Registration.propTypes = {};

export default Registration;