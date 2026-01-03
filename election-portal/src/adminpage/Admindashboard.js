// src/adminpage/Admindashboard.js
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, XIcon, UploadCloud } from "lucide-react";
import {
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

import "./admindashboard.css";
import "./output.css";
import axios from "axios";
/* ----------------------------------------------------------------------------
   SVG Icon Components
---------------------------------------------------------------------------- */
const HomeIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
);
const UsersIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
);
const BarChart2Icon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="18" y1="20" y2="10" /><line x1="12" x2="12" y1="20" y2="4" /><line x1="6" x2="6" y1="20" y2="14" /></svg>
);
const CheckSquareIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
);
const SettingsIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.78 1.28a2 2 0 0 0 .73 2.73l.09.09a2 2 0 0 1 0 2.83l-.09.09a2 2 0 0 0-.73 2.73l.78 1.28a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.78-1.28a2 2 0 0 0-.73-2.73l-.09-.09a2 2 0 0 1 0-2.83l.09-.09a2 2 0 0 0 .73-2.73l-.78-1.28a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
);
const MenuIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" /></svg>
);
const PrinterIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1 2 2h-2" /><rect width="12" height="8" x="6" y="14" /></svg>
);
const InfoIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
);
const PlusIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
);
const EditIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
);
const Trash2Icon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
);
const XCircleIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></svg>
);
const LogOutIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
);
/* ----------------------------------------------------------------------------
   Config & Helpers
---------------------------------------------------------------------------- */
const API_BASE_URL = import.meta?.env?.VITE_API_URL || "http://localhost:5000";
const getToken = () => sessionStorage.getItem("authToken");
async function authFetch(path, options = {}) {
    const token = getToken();
    const headers = {
        ...(options.headers || {}),
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        Authorization: `Bearer ${token}`,
    };
    const res = await fetch(path.startsWith("http") ? path : `${API_BASE_URL}${path}`, {
        ...options,
        headers,
    });
    if (res.status === 401) {
        throw new Error("Unauthorized. Please login again.");
    }
    return res;
}
function useDebouncedValue(value, delay = 300) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return debounced;
}
/* ----------------------------------------------------------------------------
   PositionsPage + PositionModal
---------------------------------------------------------------------------- */
const PositionsPage = ({ onEditPosition, setActiveMenuItem }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPosition, setEditingPosition] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [positions, setPositions] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                const [posRes, candRes] = await Promise.all([
                    authFetch("/api/admin/positions"),
                    authFetch("/api/admin/candidates"),
                ]);
                if (!posRes.ok) throw new Error("Failed to fetch positions from the server.");
                if (!candRes.ok) throw new Error("Failed to fetch candidates from the server.");
                setPositions(await posRes.json());
                setCandidates(await candRes.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const openEdit = (p) => {
        setEditingPosition(p);
        setIsModalOpen(true);
    };

    const handleSave = async ({ description, currentHolder, termStart, termEnd }) => {
        try {
            const isEditing = !!editingPosition?._id;
            const res = await authFetch(
                isEditing ? `/api/admin/positions/${editingPosition._id}` : "/api/admin/positions",
                {
                    method: isEditing ? "PUT" : "POST",
                    body: JSON.stringify({ description, currentHolder, termStart, termEnd }),
                }
            );
            if (!res.ok) throw new Error("Failed to save position.");
            const saved = await res.json();
            setPositions((prev) =>
                isEditing ? prev.map((p) => (p._id === saved._id ? saved : p)) : [saved, ...prev]
            );
            setIsModalOpen(false);
            setEditingPosition(null);
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDelete = async (positionId) => {
        if (!window.confirm("Delete this position? This may affect existing candidates.")) return;
        try {
            const res = await authFetch(`/api/admin/positions/${positionId}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete position.");
            setPositions((prev) => prev.filter((pos) => pos._id !== positionId));
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <div className="p-6">Loading positions...</div>;
    if (error) return <div className="p-6 text-red-500">Error: {error}</div>;

    return (
        <div className="bg-gray-100 min-h-screen flex-1 px-6 pb-6 pt-0">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                    <button
                        onClick={() => setActiveMenuItem("New Position")}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md flex items-center shadow-md"
                    >
                        <PlusIcon className="w-5 h-5 mr-2" /> New
                    </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Description
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Current Holder
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Term Start
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Term End
                                </th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Tools
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {positions.length ? (
                                positions.map((position) => (
                                    <tr key={position._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {position.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {position.currentHolder || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {position.termStart
                                                ? new Date(position.termStart).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {position.termEnd
                                                ? new Date(position.termEnd).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <button
                                                onClick={() => onEditPosition(position._id)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 mr-2">
                                                <EditIcon className="w-4 h-4 mr-1" /> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(position._id)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700"
                                            >
                                                <Trash2Icon className="w-4 h-4 mr-1" /> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-4 text-center text-sm text-gray-500"
                                    >
                                        No positions found. Please add one.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const EditPositionPage = ({ positionId, setActiveMenuItem }) => {
    const [position, setPosition] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [fieldToEdit, setFieldToEdit] = useState('');
    const [newValue, setNewValue] = useState('');

    // This array now includes the new date fields and removes 'Description'
    const positionDetails = [
        { value: 'currentHolder', label: 'Current Holder' },
        { value: 'termStart', label: 'Term Start Date' },
        { value: 'termEnd', label: 'Term End Date' },
    ];

    useEffect(() => {
        if (!positionId) {
            setError("No position selected.");
            setLoading(false);
            return;
        }
        const fetchPosition = async () => {
            try {
                const res = await authFetch(`/api/admin/positions/${positionId}`);
                if (!res.ok) throw new Error("Failed to fetch position data.");
                setPosition(await res.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchPosition();
    }, [positionId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fieldToEdit || !newValue) {
            alert("Please select a field and enter a new value.");
            return;
        }
        try {
            const res = await authFetch(`/api/admin/positions/${positionId}`, {
                method: 'PUT',
                body: JSON.stringify({ [fieldToEdit]: newValue })
            });
            if (!res.ok) throw new Error("Failed to update position.");
            alert("Position updated successfully!");
            setActiveMenuItem('Positions');
        } catch (err) {
            alert(err.message);
        }
    };

    const handleFieldChange = (selectedField) => {
        setFieldToEdit(selectedField);
        if (position) {
            const currentValue = position[selectedField];
            // Correctly format the date for the input field
            if (selectedField === 'termStart' || selectedField === 'termEnd') {
                setNewValue(currentValue ? new Date(currentValue).toISOString().slice(0, 10) : '');
            } else {
                setNewValue(currentValue || '');
            }
        }
    };

    // Function to determine the input type based on the selected field
    const getInputType = () => {
        if (fieldToEdit === 'termStart' || fieldToEdit === 'termEnd') {
            return 'date';
        }
        return 'text';
    };


    if (loading) return <div className="p-6">Loading position details...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;

    return (
        <div className="bg-gray-50 min-h-screen flex-1 px-6 pb-6 pt-0">
            <div className="flex items-center justify-between mb-6">
                <button onClick={() => setActiveMenuItem("Positions")} className="flex items-center text-gray-600 hover:text-gray-800 transition">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Positions List
                </button>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Edit Position</h2>
                {position && <p className="text-gray-500 mb-6 text-sm">Editing details for: {position.description}</p>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="fieldToEdit" className="block text-sm font-medium text-gray-900 mb-1">Field to Update</label>
                        <select
                            id="fieldToEdit"
                            value={fieldToEdit}
                            onChange={(e) => handleFieldChange(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                        >
                            <option value="" disabled>Select a field...</option>
                            {positionDetails.map(field => (
                                <option key={field.value} value={field.value}>{field.label}</option>
                            ))}
                        </select>
                    </div>

                    {fieldToEdit && (
                        <div>
                            <label htmlFor="newValue" className="block text-sm font-medium text-gray-900 mb-1">New Value for {positionDetails.find(f => f.value === fieldToEdit)?.label}</label>
                            <input
                                id="newValue"
                                type={getInputType()}
                                value={newValue}
                                onChange={(e) => setNewValue(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                                required
                            />
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center shadow-lg">
                            <EditIcon className="w-5 h-5 mr-2" />
                            Update Position
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const AddPositionPage = ({ setActiveMenuItem }) => {
    const [candidates, setCandidates] = useState([]);
    const [formData, setFormData] = useState({
        description: '',
        currentHolder: '',
        candidate: '',
        termStart: '',
        termEnd: ''
    });
    useEffect(() => {
        // Fetch candidates for the dropdown
        const fetchCandidates = async () => {
            try {
                const token = sessionStorage.getItem('authToken');
                const response = await fetch('http://localhost:5000/api/admin/candidates', {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                if (!response.ok) throw new Error('Failed to fetch candidates');
                const data = await response.json();
                setCandidates(data);
            } catch (err) {
                console.error(err.message);
            }
        };
        fetchCandidates();
    }, []);
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.candidate || !formData.termStart || !formData.termEnd) {
            alert('Please fill all required fields.');
            return;
        }
        alert('Position is being saved');
        try {
            const token = sessionStorage.getItem('authToken');
            const response = await fetch('http://localhost:5000/api/admin/positions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            if (!response.ok) throw new Error('Failed to save position');
            // Redirect back to the positions list page on success
            setActiveMenuItem('Positions');
        } catch (err) {
            alert(err.message);
        }
    };
    return (
        <div className="bg-gray-100 min-h-screen flex-1 px-6 pb-6 pt-0">
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={() => setActiveMenuItem("Positions")}
                    className="flex items-center text-gray-600 hover:text-gray-800 transition"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Position
                </button>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Create New Position</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Description / Position */}
                    <div>
                        <p className="mb-1 text-sm font-medium text-gray-900">Description / Position</p>
                        <input
                            type="text"
                            name="description"
                            id="description"
                            aria-label="Description / Position"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            placeholder="e.g., Student Council President"
                        />
                    </div>
                    {/* Current Holder Name */}
                    <div>
                        <p className="mb-1 text-sm font-medium text-gray-900">Current Holder Name</p>
                        <input
                            type="text"
                            name="currentHolder"
                            id="currentHolder"
                            aria-label="Current Holder Name"
                            value={formData.currentHolder}
                            onChange={handleChange}
                            placeholder="(Optional)"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        />
                    </div>
                    {/* Assign Candidate */}
                    <div>
                        <p className="mb-1 text-sm font-medium text-gray-900">Assign Candidate</p>
                        <select
                            name="candidate"
                            id="candidate"
                            aria-label="Assign Candidate"
                            value={formData.candidate}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        >
                            <option value="" disabled>Select a candidate</option>
                            {candidates.map(cand => (
                                <option key={cand._id} value={cand._id}>
                                    {`${cand.firstname} ${cand.lastname}`}
                                </option>
                            ))}
                        </select>
                    </div>
                    {/* Term Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="mb-1 text-sm font-medium text-gray-900">Term Start Date</p>
                            <input
                                type="date"
                                name="termStart"
                                id="termStart"
                                aria-label="Term Start Date"
                                value={formData.termStart}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                        <div>
                            <p className="mb-1 text-sm font-medium text-gray-900">Term End Date</p>
                            <input
                                type="date"
                                name="termEnd"
                                id="termEnd"
                                aria-label="Term End Date"
                                value={formData.termEnd}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                    </div>
                    {/* Submit */}
                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-md flex items-center shadow-md"
                        >
                            <PlusIcon className="w-5 h-5 mr-2" /> Save Position
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
/* ----------------------------------------------------------------------------
   CandidateModal (re-usable for create/edit)
---------------------------------------------------------------------------- */
const CandidateModal = ({ isOpen, onClose, onSubmit, positions, initialData }) => {
    const [formData, setFormData] = useState({
        firstname: "",
        lastname: "",
        position: "",
        platform: "",
        photo: "",
    });
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({
                    firstname: initialData.firstname || "",
                    lastname: initialData.lastname || "",
                    position: initialData.position?._id || "",
                    platform: initialData.platform || "",
                    photo: initialData.photo || "",
                });
            } else {
                setFormData({
                    firstname: "",
                    lastname: "",
                    position: "",
                    platform: "",
                    photo: "",
                });
            }
        }
    }, [isOpen, initialData]);
    const handleChange = (e) =>
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.position) {
            alert("Please select a position.");
            return;
        }
        onSubmit(formData);
    };
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                <h3 className="text-2xl font-semibold text-gray-800 mb-6">
                    {initialData ? "Edit Candidate" : "Add New Candidate"}
                </h3>
                <form onSubmit={handleSubmit}>
                    {/* First & Last Name */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label
                                htmlFor="firstname"
                                className="block text-sm font-medium text-gray-700"
                            >
                                First Name
                            </label>
                            <input
                                type="text"
                                id="firstname"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="lastname"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Last Name
                            </label>
                            <input
                                type="text"
                                id="lastname"
                                name="lastname"
                                value={formData.lastname}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            />
                        </div>
                    </div>
                    {/* Position */}
                    <div className="mb-4">
                        <label
                            htmlFor="position"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Select a position
                        </label>
                        <select
                            id="position"
                            name="position"
                            value={formData.position}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-gray-300 p-3 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="" disabled>
                                Select a position
                            </option>
                            {positions.map((pos) => (
                                <option key={pos._id} value={pos._id}>
                                    {pos.description}
                                </option>
                            ))}
                        </select>
                    </div>
                    {/* Photo URL */}
                    <div className="mb-4">
                        <label
                            htmlFor="photo"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Photo URL
                        </label>
                        <input
                            type="text"
                            id="photo"
                            name="photo"
                            value={formData.photo}
                            onChange={handleChange}
                            placeholder="https://example.com/photo.jpg"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        />
                    </div>
                    {/* Platform */}
                    <div className="mb-4">
                        <label
                            htmlFor="platform"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Platform (Manifesto / Vision)
                        </label>
                        <textarea
                            id="platform"
                            name="platform"
                            value={formData.platform}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Write candidate's platform, goals, or vision…"
                            className="w-full rounded-lg border border-gray-300 p-3 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    {/* Actions */}
                    <div className="flex justify-end space-x-3 mt-6 border-t pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md"
                        >
                            Save Candidate
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const EditCandidatePage = ({ candidateId, setActiveMenuItem }) => {
    const [candidate, setCandidate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [fieldToEdit, setFieldToEdit] = useState('');
    const [newValue, setNewValue] = useState('');

    const candidateDetails = [
        { value: 'firstname', label: 'First Name' },
        { value: 'lastname', label: 'Last Name' },
        { value: 'platform', label: 'Platform' },
        { value: 'photo', label: 'Photo URL' },
    ];

    useEffect(() => {
        if (!candidateId) {
            setError("No candidate selected.");
            setLoading(false);
            return;
        }
        const fetchCandidate = async () => {
            try {
                const res = await authFetch(`/api/admin/candidates/${candidateId}`);
                if (!res.ok) throw new Error("Failed to fetch candidate data.");
                setCandidate(await res.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchCandidate();
    }, [candidateId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fieldToEdit || !newValue) {
            alert("Please select a field and enter a new value.");
            return;
        }
        try {
            const res = await authFetch(`/api/admin/candidates/${candidateId}`, {
                method: 'PUT',
                body: JSON.stringify({ [fieldToEdit]: newValue })
            });
            if (!res.ok) throw new Error("Failed to update candidate.");
            alert("Candidate updated successfully!");
            setActiveMenuItem('Candidates'); // Redirect back to the candidates list
        } catch (err) {
            alert(err.message);
        }
    };

    const handleFieldChange = (selectedField) => {
        setFieldToEdit(selectedField);
        if (candidate) {
            setNewValue(candidate[selectedField] || '');
        }
    };

    if (loading) return <div className="p-6">Loading candidate details...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;

    return (
        <div className="bg-gray-50 min-h-screen flex-1 px-6 pb-6 pt-0">
            <div className="flex items-center justify-between mb-6">
                <button onClick={() => setActiveMenuItem("Candidates")} className="flex items-center text-gray-600 hover:text-gray-800 transition">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Candidates List
                </button>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Edit Candidate</h2>
                {candidate && <p className="text-gray-500 mb-6 text-sm">Editing details for: {candidate.firstname} {candidate.lastname}</p>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="fieldToEdit" className="block text-sm font-medium text-gray-900 mb-1">Field to Update</label>
                        <select
                            id="fieldToEdit"
                            value={fieldToEdit}
                            onChange={(e) => handleFieldChange(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                        >
                            <option value="" disabled>Select a field...</option>
                            {candidateDetails.map(field => (
                                <option key={field.value} value={field.value}>{field.label}</option>
                            ))}
                        </select>
                    </div>

                    {fieldToEdit && (
                        <div>
                            <label htmlFor="newValue" className="block text-sm font-medium text-gray-900 mb-1">New Value for {candidateDetails.find(f => f.value === fieldToEdit)?.label}</label>
                            <input
                                id="newValue"
                                type="text"
                                value={newValue}
                                onChange={(e) => setNewValue(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                                required
                            />
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center shadow-lg">
                            <EditIcon className="w-5 h-5 mr-2" />
                            Update Candidate
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/* ----------------------------------------------------------------------------
   VotesPage (Live)
---------------------------------------------------------------------------- */
const VotesPage = () => {
    // list of all elections (we will filter to only live)
    const [elections, setElections] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");

    // detail modal state
    const [selected, setSelected] = React.useState(null); // the election object
    const [stats, setStats] = React.useState([]);         // [{ name, votes }]
    const [totalVotes, setTotalVotes] = React.useState(0);

    // --- Helpers ---
    const now = () => new Date();

    const isLive = (e) =>
        e?.status === 'live' || e?.status === 'started' ||
        (() => {
            const now = Date.now();
            const s = e?.startDate ? new Date(e.startDate).getTime() : 0;
            const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
            return s && ed && now >= s && now <= ed;
        })();

    const getPositionName = (e) => {
        // Common fields seen in the project
        if (e?.position?.name) return e.position.name;
        if (Array.isArray(e?.positions) && e.positions.length) {
            const first = e.positions[0];
            return first?.name || first?.title || "Position";
        }
        return e?.positionName || "Position";
    };

    const getCandidateName = (c) =>
        [c?.firstname, c?.lastname].filter(Boolean).join(" ") ||
        c?.fullname || c?.name || "Candidate";

    const COLORS = ["#2563eb", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7", "#84cc16", "#f97316"];

    // Try a request; if it fails, fall back to another endpoint
    const tryFetchJson = async (url, opts = {}) => {
        const res = await fetch(url, { credentials: "include", ...opts });
        const ct = res.headers.get("content-type") || "";
        const body = ct.includes("application/json") ? await res.json() : null;
        if (!res.ok) throw new Error(body?.message || `HTTP ${res.status}`);
        return body;
    };

    // Load all elections (admin endpoint first; fallback to public list)
    const loadElections = React.useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            // 1) Admin endpoint (if available in your project)
            let arr = await tryFetchJson("/api/admin/elections");
            if (!Array.isArray(arr)) arr = [];
            setElections(arr);
        } catch (e1) {
            try {
                // 2) Fallback: public list of elections
                let arr = await tryFetchJson("/api/public-elections/public");
                if (!Array.isArray(arr)) arr = [];
                setElections(arr);
            } catch (e2) {
                setError("Could not load elections");
            }
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => { loadElections(); }, [loadElections]);

    const liveElections = React.useMemo(
        () => elections.filter(isLive),
        [elections]
    );

    // --- Load live stats for the selected election & poll every 5s ---
    React.useEffect(() => {
        if (!selected) return;
        let timer;

        const normalizeCounts = (raw, election) => {
            // Accept shapes like:
            //  - [{ candidate: <id>, votes: n }, ...]
            //  - [{ _id: <candidateId>, count: n }, ...]
            //  - { counts: [...] }
            let arr = [];
            if (Array.isArray(raw)) {
                arr = raw.map(r => ({
                    candidate: String(r.candidate ?? r._id ?? r.id ?? ""),
                    votes: Number(r.votes ?? r.count ?? r.total ?? 0),
                }));
            } else if (Array.isArray(raw?.counts)) {
                arr = raw.counts.map(r => ({
                    candidate: String(r.candidate ?? r._id ?? r.id ?? ""),
                    votes: Number(r.votes ?? r.count ?? 0),
                }));
            }

            // map candidate id -> candidate object to display names
            const cmap = new Map();
            (election?.candidates || []).forEach(c => {
                const id = String(c?._id ?? c?.id ?? c);
                cmap.set(id, c);
            });

            const pretty = arr.map(it => ({
                name: getCandidateName(cmap.get(it.candidate)),
                votes: it.votes,
            }));

            const total = pretty.reduce((s, x) => s + (x.votes || 0), 0);
            return { pretty, total };
        };

        const load = async () => {
            try {
                // Prefer an admin results endpoint if present; otherwise public one
                let raw;
                try {
                    raw = await tryFetchJson(`/api/admin/elections/${selected._id}/results`);
                } catch {
                    raw = await tryFetchJson(`/api/public-elections/${selected._id}/results`);
                }
                const { pretty, total } = normalizeCounts(raw, selected);
                setStats(pretty);
                setTotalVotes(total);
            } catch {
                // ignore polling errors
            }
        };

        load();
        timer = setInterval(load, 5000);
        return () => clearInterval(timer);
    }, [selected]);

    return (
        <div className="px-0 md:px-1">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-extrabold text-gray-800">Live Elections</h1>
                <button
                    onClick={loadElections}
                    className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 shadow"
                >
                    Refresh
                </button>
            </div>

            {/* Loading / Error */}
            {loading && <div className="text-gray-600">Loading elections…</div>}
            {error && !loading && <div className="text-red-600">{error}</div>}

            {/* Empty state */}
            {!loading && !error && liveElections.length === 0 && (
                <div className="text-gray-600">No elections are live right now.</div>
            )}

            {/* Grid of live elections (scrollable if many) */}
            {liveElections.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
                    {liveElections.map((e) => (
                        <button
                            key={e._id || e.id || e.title}
                            className="text-left bg-white rounded-lg shadow hover:shadow-lg transition p-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onClick={() => setSelected(e)}
                        >
                            <div className="text-lg font-bold text-gray-900">{e.title || "Election"}</div>
                            <div className="text-sm text-gray-700">{getPositionName(e)}</div>
                            <div className="text-xs text-gray-500 mt-2">
                                <span>Start: {e.startDate ? new Date(e.startDate).toLocaleString() : "—"}</span>
                                <br />
                                <span>End:&nbsp;&nbsp;{e.endDate ? new Date(e.endDate).toLocaleString() : "—"}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {/* Modal with live stats */}
            {selected && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 grid place-items-center p-3"
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="bg-white rounded-xl shadow-xl w-full max-w-4xl p-4 md:p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="text-xl font-extrabold text-gray-900">
                                    {selected.title}
                                </div>
                                <div className="text-sm text-gray-600">{getPositionName(selected)}</div>
                            </div>
                            <button
                                className="rounded-md px-3 py-1 bg-gray-200 hover:bg-gray-300"
                                onClick={() => setSelected(null)}
                            >
                                Close
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                            {/* Candidate list with live counts */}
                            <div className="border rounded-lg p-3">
                                <div className="font-semibold mb-2">Live counts</div>
                                <ul className="space-y-2">
                                    {stats.map((row, i) => (
                                        <li
                                            key={row.name + i}
                                            className="flex items-center justify-between rounded bg-gray-50 px-3 py-2"
                                        >
                                            <span className="font-medium text-gray-800">{row.name}</span>
                                            <span className="text-blue-700 font-semibold">{row.votes}</span>
                                        </li>
                                    ))}
                                    {stats.length === 0 && (
                                        <li className="text-gray-500">No votes yet.</li>
                                    )}
                                </ul>
                                <div className="text-xs text-gray-500 mt-2">
                                    Total votes: <span className="font-semibold">{totalVotes}</span>
                                </div>
                            </div>

                            {/* Pie chart */}
                            <div className="border rounded-lg p-3">
                                <div className="font-semibold mb-2">Vote distribution</div>
                                <div style={{ width: "100%", height: 280 }}>
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie
                                                data={stats}
                                                dataKey="votes"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={90}
                                                labelLine={false}
                                                label={({ name, percent }) =>
                                                    `${name} ${(percent * 100 || 0).toFixed(0)}%`
                                                }
                                            >
                                                {stats.map((_, i) => (
                                                    <Cell
                                                        key={`cell-${i}`}
                                                        fill={COLORS[i % COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end mt-4">
                            <button
                                onClick={() => setSelected(null)}
                                className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


/* ----------------------------------------------------------------------------
   VotersPage
---------------------------------------------------------------------------- */
const VotersPage = ({ onEditVoter, setActiveMenuItem }) => {
    const [voters, setVoters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const debouncedSearch = useDebouncedValue(searchTerm, 300);
    const [currentPage, setCurrentPage] = useState(1);

    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedVoter, setSelectedVoter] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await authFetch("/api/admin/voters");
                if (!res.ok) throw new Error("Failed to fetch data");
                setVoters(await res.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, []);
    const handleViewDetails = (voter) => {
        setSelectedVoter(voter);
        setIsDetailModalOpen(true);
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("Are you sure you want to delete this voter?")) return;
        try {
            await authFetch(`/api/admin/voters/${userId}`, { method: "DELETE" });
            setVoters((prev) => prev.filter((voter) => voter._id !== userId));
            alert("Voter deleted successfully");
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };
    const filteredVoters = voters.filter((voter) => {
        const firstName = voter.first_name || "";
        const lastName = voter.last_name || "";
        const email = voter.email || "";
        const term = debouncedSearch.toLowerCase();
        return (
            firstName.toLowerCase().includes(term) ||
            lastName.toLowerCase().includes(term) ||
            email.toLowerCase().includes(term)
        );
    });
    const totalPages = Math.ceil(filteredVoters.length / entriesPerPage) || 1;
    const startIndex = (currentPage - 1) * entriesPerPage;
    const endIndex = startIndex + entriesPerPage;
    const currentVoters = filteredVoters.slice(startIndex, endIndex);
    useEffect(() => { setCurrentPage(1); }, [entriesPerPage, debouncedSearch]);
    if (loading) return <div className="p-6">Loading voters...</div>;
    if (error) return <div className="p-6 text-red-500">Error: {error}</div>;
    return (
        <>
            <VoterDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                voter={selectedVoter}
            />
            <div className="bg-gray-100 min-h-screen flex-1 px-6 pb-6 pt-0">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 space-y-4 sm:space-y-0">
                        <button
                            onClick={() => setActiveMenuItem('User Requests')}
                            className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-md flex items-center shadow-md"
                        >
                            <UsersIcon className="w-5 h-5 mr-2" /> User Requests
                        </button>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center">
                                <label htmlFor="entries" className="text-gray-700 text-sm mr-2">Show</label>
                                <select
                                    id="entries"
                                    className="border border-gray-300 rounded-md p-2 pl-3 pr-8 text-sm custom-select"
                                    value={entriesPerPage}
                                    onChange={(e) => { setEntriesPerPage(Number(e.target.value)); }}
                                >
                                    <option value="10">10</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                                <span className="text-gray-700 text-sm ml-2">Search</span>
                            </div>
                            <div className="flex items-center">
                                <label htmlFor="search" className="text-gray-700 text-sm mr-2">Search:</label>
                                <input
                                    type="text"
                                    id="search"
                                    className="border border-gray-300 rounded-md p-2 text-sm"
                                    placeholder="Search voters..."
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200">                            <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Voter Id</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Firstname</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lastname</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone Number</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Function</th>
                            </tr>
                        </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentVoters.map((voter) => (
                                    <tr key={voter._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{voter._id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{voter.first_name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{voter.last_name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{voter.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{voter.phone}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <button
                                                onClick={() => handleViewDetails(voter)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 mr-2">
                                                <InfoIcon className="w-4 h-4 mr-1" /> Detail
                                            </button>
                                            <button
                                                onClick={() => onEditVoter(voter._id)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 mr-2">
                                                <EditIcon className="w-4 h-4 mr-1" /> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(voter._id)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700"
                                            >
                                                <Trash2Icon className="w-4 h-4 mr-1" /> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {!currentVoters.length && (
                                    <tr><td colSpan="6" className="px-6 py-6 text-center text-sm text-gray-500">No matches.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0">
                        <div className="text-sm text-gray-700">
                            Showing {filteredVoters.length ? startIndex + 1 : 0} to {Math.min(endIndex, filteredVoters.length)} of {filteredVoters.length} entries
                        </div>
                        {Math.ceil(filteredVoters.length / entriesPerPage) > 1 && (
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                <button onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                                    Previous
                                </button>
                                {Array.from({ length: Math.ceil(filteredVoters.length / entriesPerPage) }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === page ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filteredVoters.length / entriesPerPage)))} disabled={currentPage === Math.ceil(filteredVoters.length / entriesPerPage)} className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                                    Next
                                </button>
                            </nav>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

const VoterDetailModal = ({ isOpen, onClose, voter }) => {
    if (!isOpen || !voter) return null;

    const detailItems = [
        { label: 'First Name', value: voter.first_name },
        { label: 'Middle Name', value: voter.middle_name || '-' },
        { label: 'Last Name', value: voter.last_name },
        { label: 'Gender', value: voter.gender },
        { label: 'Birth Date', value: new Date(voter.birth_date).toLocaleDateString() },
        { label: 'Address', value: voter.address },
        { label: 'Phone', value: voter.phone },
        { label: 'Email', value: voter.email },
        { label: 'Aadhaar No.', value: voter.aadharno },
        { label: 'PAN No.', value: voter.panno },
        { label: 'Birth Place', value: voter.birth_place },
        { label: 'Nickname', value: voter.nickname },
        { label: 'Role', value: voter.role },
        { label: 'Registered On', value: new Date(voter.createdAt).toLocaleString() },
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                <div className="flex items-center justify-between border-b px-6 py-4">
                    <h3 className="text-xl font-semibold text-gray-800">Voter Details</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <XIcon className="w-5 h-5" />
                    </button>
                </div>
                <div className="max-h-96 overflow-y-auto p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                        {detailItems.map(item => (
                            <div key={item.label}>
                                <p className="text-sm font-medium text-gray-500">{item.label}</p>
                                <p className="text-md text-gray-900">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex justify-end border-t px-6 py-4">
                    <button onClick={onClose} className="px-4 py-2 rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

const EditVoterPage = ({ voterId, setActiveMenuItem }) => {
    const [voter, setVoter] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [fieldToEdit, setFieldToEdit] = useState('');
    const [newValue, setNewValue] = useState('');

    useEffect(() => {
        if (!voterId) {
            setError("No voter selected.");
            setLoading(false);
            return;
        }
        const fetchVoter = async () => {
            try {
                const res = await authFetch(`/api/admin/voters/${voterId}`);
                if (!res.ok) throw new Error("Failed to fetch voter data.");
                setVoter(await res.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchVoter();
    }, [voterId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fieldToEdit || !newValue) {
            alert("Please select a field and enter a new value.");
            return;
        }

        try {
            const res = await authFetch(`/api/admin/voters/${voterId}`, {
                method: 'PUT',
                body: JSON.stringify({ [fieldToEdit]: newValue })
            });
            if (!res.ok) throw new Error("Failed to update voter.");
            alert("Voter updated successfully!");
            setActiveMenuItem('Voters'); // Redirect back to the voters list
        } catch (err) {
            alert(err.message);
        }
    };

    const voterDetails = [
        { value: 'first_name', label: 'First Name' },
        { value: 'last_name', label: 'Last Name' },
        { value: 'email', label: 'Email' },
        { value: 'phone', label: 'Phone' },
        { value: 'address', label: 'Address' },
    ];

    if (loading) return <div className="p-6">Loading voter details...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen flex-1">
            <div className="flex items-center justify-between mb-6">
                <button onClick={() => setActiveMenuItem("Voters")} className="flex items-center text-gray-600 hover:text-gray-800 transition">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Voters List
                </button>
            </div>
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Edit Voter</h2>
                {voter && <p className="text-gray-500 mb-6 text-sm">Editing details for: {voter.first_name} {voter.last_name}</p>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="fieldToEdit" className="block text-sm font-medium text-gray-900 mb-1">Field to Update</label>
                        <select
                            id="fieldToEdit"
                            value={fieldToEdit}
                            onChange={(e) => {
                                setFieldToEdit(e.target.value);
                                // Pre-fill the input with the current value
                                setNewValue(voter ? voter[e.target.value] : '');
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                        >
                            <option value="" disabled>Select a field...</option>
                            {voterDetails.map(field => (
                                <option key={field.value} value={field.value}>{field.label}</option>
                            ))}
                        </select>
                    </div>

                    {fieldToEdit && (
                        <div>
                            <label htmlFor="newValue" className="block text-sm font-medium text-gray-900 mb-1">New Value for {voterDetails.find(f => f.value === fieldToEdit)?.label}</label>
                            <input
                                id="newValue"
                                type="text"
                                value={newValue}
                                onChange={(e) => setNewValue(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                                required
                            />
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center shadow-lg">
                            <EditIcon className="w-5 h-5 mr-2" />
                            Update Voter
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/* ----------------------------------------------------------------------------
   UserRequestsPage
---------------------------------------------------------------------------- */
const UserRequestsPage = ({ setActiveMenuItem }) => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    useEffect(() => {
        (async () => {
            try {
                const res = await authFetch("/api/admin/pending-users");
                if (!res.ok) throw new Error("Failed to fetch requests");
                setRequests(await res.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, []);
    // --- inside src/adminpage/Admindashboard.js ---
    // UserRequestsPage component: replace these two handlers

    const handleApprove = async (requestId) => {
        try {
            // ✅ matches backend: POST /api/admin/approve-user/:id
            const res = await authFetch(`/api/admin/approve-user/${requestId}`, {
                method: "POST",
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || "Failed to approve user");
            }
            // remove from UI
            setRequests((prev) => prev.filter((r) => r._id !== requestId));
            alert("User approved");
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDeny = async (requestId) => {
        if (!window.confirm("Deny this request?")) return;
        try {
            // ✅ matches backend: DELETE /api/admin/deny-user/:id
            const res = await authFetch(`/api/admin/deny-user/${requestId}`, {
                method: "DELETE",
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || "Failed to deny user");
            }
            setRequests((prev) => prev.filter((r) => r._id !== requestId));
            alert("Request denied");
        } catch (err) {
            alert(err.message);
        }
    };

    const filteredRequests = requests.filter((req) => {
        const fullName = `${req.first_name || ""} ${req.last_name || ""}`;
        const email = req.email || "";
        const term = searchTerm.toLowerCase();
        return fullName.toLowerCase().includes(term) || email.toLowerCase().includes(term);
    });
    const totalPages = Math.ceil(filteredRequests.length / entriesPerPage) || 1;
    const startIndex = (currentPage - 1) * entriesPerPage;
    const endIndex = startIndex + entriesPerPage;
    const currentRequests = filteredRequests.slice(startIndex, endIndex);
    useEffect(() => { setCurrentPage(1); }, [entriesPerPage, searchTerm]);
    if (loading) return <div className="p-6">Loading Requests...</div>;
    if (error) return <div className="p-6 text-red-500">Error: {error}</div>;
    return (
        <div className="bg-gray-100 min-h-screen flex-1 px-6 pb-6 pt-0">
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={() => setActiveMenuItem("Voters")}
                    className="flex items-center text-gray-600 hover:text-gray-800 transition"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Voters Page
                </button>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 space-y-4 sm:space-y-0">
                    <h2 className="text-xl font-semibold">Pending User Requests</h2>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                            <label htmlFor="entries" className="text-gray-700 text-sm mr-2">Show</label>
                            <select
                                id="entries"
                                className="border border-gray-300 rounded-md p-2 text-sm custom-select"
                                value={entriesPerPage}
                                onChange={(e) => { setEntriesPerPage(Number(e.target.value)); setCurrentPage(1); }}
                            >
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                            </select>
                        </div>
                        <div className="flex items-center">
                            <label htmlFor="search" className="text-gray-700 text-sm mr-2">Search:</label>
                            <input
                                type="text"
                                id="search"
                                className="border border-gray-300 rounded-md p-2 text-sm"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                            />
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {currentRequests.length > 0 ? currentRequests.map((req) => (
                                <tr key={req._id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{`${req.first_name} ${req.last_name}`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.phone}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <button onClick={() => handleApprove(req._id)} className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 mr-2">
                                            Approve
                                        </button>
                                        <button onClick={() => handleDeny(req._id)} className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700">
                                            Deny
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">No pending requests found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0">
                    <div className="text-sm text-gray-700">
                        Showing {currentRequests.length > 0 ? startIndex + 1 : 0} to {Math.min(endIndex, filteredRequests.length)} of {filteredRequests.length} entries
                    </div>
                    {totalPages > 1 && (
                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                            <button onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                                Previous
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    onClick={() => setCurrentPage(page)}
                                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === page ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                                >
                                    {page}
                                </button>
                            ))}
                            <button onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                                Next
                            </button>
                        </nav>
                    )}
                </div>
            </div>
        </div>
    );
};
/* ----------------------------------------------------------------------------
   CandidatesPage
---------------------------------------------------------------------------- */
const CandidatesPage = ({ setActiveMenuItem, onEditCandidate }) => {
    const [positions, setPositions] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCandidate, setEditingCandidate] = useState(null);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const debouncedSearch = useDebouncedValue(searchTerm, 300);
    const [currentPage, setCurrentPage] = useState(1);
    useEffect(() => {
        (async () => {
            try {
                const [candidatesRes, positionsRes] = await Promise.all([
                    authFetch("/api/admin/candidates"),
                    authFetch("/api/admin/positions"),
                ]);
                if (!candidatesRes.ok || !positionsRes.ok) throw new Error("Failed to fetch data");
                setCandidates(await candidatesRes.json());
                setPositions(await positionsRes.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, []);
    const handleSaveCandidate = async (candidateData) => {
        const isEditing = !!editingCandidate;
        const url = isEditing ? `/api/admin/candidates/${editingCandidate._id}` : "/api/admin/candidates";
        const method = isEditing ? "PUT" : "POST";
        try {
            const res = await authFetch(url, { method, body: JSON.stringify(candidateData) });
            if (!res.ok) throw new Error("Failed to save candidate");
            const savedCandidate = await res.json();
            const fullCandidate = {
                ...savedCandidate,
                position: positions.find((p) => p._id === savedCandidate.position) || savedCandidate.position,
            };
            setCandidates((prev) =>
                isEditing ? prev.map((c) => (c._id === savedCandidate._id ? fullCandidate : c)) : [fullCandidate, ...prev]
            );
            setIsModalOpen(false);
            setEditingCandidate(null);
        } catch (err) {
            alert(err.message);
        }
    };
    const handleDeleteCandidate = async (candidateId) => {
        if (!window.confirm("Are you sure you want to delete this candidate?")) return;
        try {
            const res = await authFetch(`/api/admin/candidates/${candidateId}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to delete candidate.");
            setCandidates((prev) => prev.filter((c) => c._id !== candidateId));
        } catch (err) {
            alert(err.message);
        }
    };
    const filtered = candidates.filter((candidate) => {
        const firstname = candidate.firstname || "";
        const lastname = candidate.lastname || "";
        const position = candidate.position?.description || "";
        const term = debouncedSearch.toLowerCase();
        return (
            firstname.toLowerCase().includes(term) ||
            lastname.toLowerCase().includes(term) ||
            position.toLowerCase().includes(term)
        );
    });
    const totalPages = Math.ceil(filtered.length / entriesPerPage) || 1;
    const startIndex = (currentPage - 1) * entriesPerPage;
    const endIndex = startIndex + entriesPerPage;
    const currentCandidates = filtered.slice(startIndex, endIndex);
    useEffect(() => { setCurrentPage(1); }, [entriesPerPage, debouncedSearch]);
    if (loading) return <div className="p-6">Loading candidates...</div>;
    if (error) return <div className="p-6 text-red-500">Error: {error}</div>;
    return (
        <>
            <CandidateModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingCandidate(null); }}
                onSubmit={handleSaveCandidate}
                positions={positions}
                initialData={editingCandidate}
            />
            <div className="bg-gray-100 min-h-screen flex-1 px-6 pb-6 pt-0">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                        <button
                            onClick={() => setActiveMenuItem("Add Candidate")}
                            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md flex items-center shadow-md"
                        >
                            <PlusIcon className="w-5 h-5 mr-2" /> New Candidate
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center">
                                <label htmlFor="candidates-entries" className="text-gray-700 text-sm mr-2">Show</label>
                                <select
                                    id="candidates-entries"
                                    className="border border-gray-300 rounded-md p-2 pl-3 w-20 pr-8 text-sm"
                                    value={entriesPerPage}
                                    onChange={(e) => {
                                        setEntriesPerPage(Number(e.target.value));
                                        setCurrentPage(1); // reset to first page when size changes
                                    }}
                                >
                                    <option value="10">10</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                    <option value="100">100</option>
                                </select>
                                <span className="text-gray-700 text-sm ml-2">Search</span>
                            </div>
                            <div className="flex items-center">
                                <label htmlFor="candidates-search" className="text-gray-700 text-sm mr-2">Search:</label>
                                <input
                                    id="candidates-search"
                                    type="text"
                                    className="border border-gray-300 rounded-md p-2 text-sm"
                                    placeholder="Search candidates..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1); // reset to first page on new search
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Photo</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">First Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Tools</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentCandidates.map((candidate) => (
                                    <tr key={candidate._id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <img
                                                src={
                                                    candidate.photo
                                                        ? `${API_BASE_URL}${candidate.photo}`
                                                        : `https://placehold.co/100x100/CCCCCC/000000?text=${(candidate.firstname || "").charAt(0)}`
                                                }
                                                alt={`${candidate.firstname} ${candidate.lastname}`}
                                                className="w-12 h-12 rounded-full object-cover"
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{candidate.lastname}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{candidate.firstname}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{candidate.position?.description || "N/A"}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <button
                                                onClick={() => onEditCandidate(candidate._id)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 mr-2">
                                                <EditIcon className="w-4 h-4 mr-1" /> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteCandidate(candidate._id)}
                                                className="inline-flex items-center px-4 py-2 border text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700"
                                            >
                                                <Trash2Icon className="w-4 h-4 mr-1" /> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {!currentCandidates.length && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-6 text-center text-sm text-gray-500">No matches.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
                        <div className="text-sm text-gray-700">
                            Showing {filtered.length ? startIndex + 1 : 0} to {Math.min(endIndex, filtered.length)} of {filtered.length} entries
                        </div>
                        {totalPages > 1 && (
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                <button
                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === page ? "bg-blue-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </nav>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};
/* ----------------------------------------------------------------------------
   AddCandidatePage (file upload via FormData)
---------------------------------------------------------------------------- */
const Notification = ({ message, type, onDismiss }) => {
    if (!message) return null;
    const baseClasses = "fixed top-5 right-5 p-4 rounded-lg shadow-lg flex items-center transition-transform transform translate-x-0";
    const typeClasses = {
        success: "bg-green-100 border-green-400 text-green-800",
        error: "bg-red-100 border-red-400 text-red-800",
    };
    return (
        <div className={`${baseClasses} ${typeClasses[type]}`}>
            <div className="flex-grow">{message}</div>
            <button onClick={onDismiss} className="ml-4 text-gray-500 hover:text-gray-800">
                <XIcon className="w-5 h-5" />
            </button>
        </div>
    );
};
// --- Add Candidate Page ---
const AddCandidatePage = ({ setActiveMenuItem }) => {
    const [submitError, setSubmitError] = useState("");   // <— NEW
    const [formData, setFormData] = useState({
        firstname: "",
        lastname: "",
        position: "",
        platform: "",
    });
    const [positions, setPositions] = useState([]);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState({ message: "", type: "" });
    const fileInputRef = useRef(null);
    const openFilePicker = () => fileInputRef.current?.click();
    useEffect(() => {
        // Fetch available positions when the component mounts
        const fetchPositions = async () => {
            try {
                const token = sessionStorage.getItem("authToken");
                const response = await fetch(`${API_BASE_URL}/api/admin/positions`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!response.ok) throw new Error("Failed to fetch positions");
                const data = await response.json();
                setPositions(data);
            } catch (err) {
                showNotification(err.message || "Could not fetch positions.", "error");
            }
        };
        fetchPositions();
    }, []);
    // Function to display notifications
    const showNotification = (message, type) => {
        setNotification({ message, type });
        // also show a persistent, in-page error for visibility
        setSubmitError(type === "error" ? message : "");
        setTimeout(() => setNotification({ message: "", type: "" }), 5000);
    };
    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhotoFile(file);
            // Preview the image
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };
    // Safely extract an error message from a Response (JSON or text)
    const extractError = async (res) => {
        try {
            const ct = res.headers.get("content-type") || "";
            if (ct.includes("application/json")) {
                const j = await res.json();
                return j?.message || JSON.stringify(j);
            }
            const t = await res.text();
            return t || `HTTP ${res.status} ${res.statusText}`;
        } catch {
            return `HTTP ${res.status} ${res.statusText}`;
        }
    };
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setSubmitError(""); // clear old error
        if (!formData.firstname.trim() || !formData.lastname.trim()) {
            showNotification("First name and Last name are required.", "error");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        if (!formData.position) {
            showNotification("Please select a position.", "error");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        if (!photoFile) {
            showNotification("Please upload a candidate photo.", "error");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        if (!photoFile.type.startsWith("image/")) {
            showNotification("Photo must be an image (jpg/png/webp/etc.)", "error");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        setLoading(true);
        const submissionData = new FormData();
        submissionData.append("firstname", formData.firstname.trim());
        submissionData.append("lastname", formData.lastname.trim());
        submissionData.append("position", formData.position);
        submissionData.append("platform", formData.platform || "");
        // send both keys to satisfy either backend expectation
        submissionData.append("photo", photoFile);
        try {
            const token = sessionStorage.getItem("authToken");
            const res = await fetch(`${API_BASE_URL}/api/admin/candidates`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`, // DO NOT set Content-Type with FormData
                },
                body: submissionData,
            });
            if (!res.ok) {
                const message = await extractError(res);
                console.error("Create candidate failed:", message);
                showNotification(message, "error");
                window.scrollTo({ top: 0, behavior: "smooth" });
                return;
            }
            showNotification("Candidate created successfully!", "success");
            setFormData({ firstname: "", lastname: "", position: "", platform: "" });
            setPhotoFile(null);
            setPhotoPreview("");
            setTimeout(() => setActiveMenuItem("Candidates"), 900);
        } catch (err) {
            console.error("Network error:", err);
            showNotification(err.message || "Network error while creating candidate.", "error");
            window.scrollTo({ top: 0, behavior: "smooth" });
        } finally {
            setLoading(false);
        }
    };
    return (
        <>
            <Notification
                message={notification.message}
                type={notification.type}
                onDismiss={() => setNotification({ message: "", type: "" })}
            />
            <div className="bg-gray-50 min-h-screen flex-1 px-6 pb-6 pt-0">
                <div className="flex items-center justify-between mb-6">
                    <button
                        onClick={() => setActiveMenuItem("Candidates")}
                        className="flex items-center text-gray-600 hover:text-gray-800 transition"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Candidates
                    </button>
                </div>
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-3xl mx-auto border border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Add New Candidate</h2>
                    {submitError && (
                        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                            {submitError}
                        </div>
                    )}
                    <p className="text-gray-500 mb-6 text-sm">
                        Fill out the details below to register a new candidate in the system.
                    </p>
                    <form onSubmit={handleFormSubmit} className="space-y-6">
                        {/* First & Last Name (with visible labels) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="firstname" className="sr-only">First Name</label>
                                <div className="mb-1 text-sm font-medium text-gray-900">First Name</div>
                                <input
                                    type="text"
                                    id="firstname"
                                    name="firstname"
                                    aria-label="First Name"
                                    placeholder="e.g., John"
                                    value={formData.firstname}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                    required
                                    className="w-full rounded-lg border border-gray-300 p-3 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="lastname" className="sr-only">Last Name</label>
                                <div className="mb-1 text-sm font-medium text-gray-900">Last Name</div>
                                <input
                                    type="text"
                                    id="lastname"
                                    name="lastname"
                                    aria-label="Last Name"
                                    placeholder="e.g., Doe"
                                    value={formData.lastname}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                    required
                                    className="w-full rounded-lg border border-gray-300 p-3 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                        {/* Position */}
                        <div>
                            <label htmlFor="position" className="sr-only">Position</label>
                            <div className="mb-1 text-sm font-medium text-gray-900">Select a position</div>
                            <select
                                id="position"
                                name="position"
                                aria-label="Position"
                                value={formData.position}
                                onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                required
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="" disabled>Select a position</option>
                                {positions.map((pos) => (
                                    <option key={pos._id} value={pos._id}>{pos.description}</option>
                                ))}
                            </select>
                        </div>
                        {/* Platform */}
                        <div>
                            <label htmlFor="platform" className="sr-only">Platform</label>
                            <div className="mb-1 text-sm font-medium text-gray-900">Platform (Manifesto / Vision)</div>
                            <textarea
                                id="platform"
                                name="platform"
                                aria-label="Platform"
                                value={formData.platform}
                                onChange={(e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))}
                                rows={3}
                                placeholder="Write candidate's platform, goals, or vision…"
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        {/* Photo Upload */}
                        <div>
                            <div className="mb-1 text-sm font-medium text-gray-900">Candidate Photo</div>
                            <div className="mt-2 flex items-center gap-4">
                                {/* Clickable circle that opens the file picker */}
                                <button
                                    type="button"
                                    onClick={openFilePicker}
                                    className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border shadow-sm overflow-hidden"
                                    aria-label="Choose candidate photo"
                                >
                                    {photoPreview ? (
                                        <img
                                            src={photoPreview}
                                            alt="Candidate Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <UploadCloud className="w-8 h-8 text-gray-400" />
                                    )}
                                </button>
                                {/* Hidden file input actually handling the selection */}
                                <input
                                    ref={fileInputRef}
                                    id="photo-upload"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handlePhotoChange}
                                />
                                {/* Optional text button to pick file as well */}
                                <button
                                    type="button"
                                    onClick={openFilePicker}
                                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Choose file
                                </button>
                            </div>
                        </div>
                        {/* Submit Button */}
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg flex items-center shadow-lg transition duration-300 ease-in-out"
                            >
                                <PlusIcon className="w-5 h-5 mr-2" />
                                {loading ? "Adding..." : "Add Candidate"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};
/* ----------------------------------------------------------------------------
   Elections
---------------------------------------------------------------------------- */



/* ----------------------------------------------------------------------------
   Elections
---------------------------------------------------------------------------- */
// ---------------- ElectionTitlePage (multi-latest, grid/carousel/list) ----------------
// ---------------- ElectionTitlePage (animated + details in history) ----------------
/* ----------------------------------------------------------------------------
   Election Title Page
---------------------------------------------------------------------------- */
const ElectionTitlePage = ({ setActiveMenuItem }) => {
    // data + UI state
    const [elections, setElections] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    const [loadedUI, setLoadedUI] = React.useState(false); // for staggered fade-in

    // Modals
    const [selectedElection, setSelectedElection] = React.useState(null);   // "View Candidates" (latest)
    const [editElection, setEditElection] = React.useState(null);           // "Edit"
    const [detailsElection, setDetailsElection] = React.useState(null);     // History "Details"
    const [detailsLoading, setDetailsLoading] = React.useState(false);
    const [detailsError, setDetailsError] = React.useState("");

    // Latest section view switcher
    const [viewMode, setViewMode] = React.useState("grid"); // "grid" | "carousel" | "list"
    const [slide, setSlide] = React.useState(0);

    // --- results for Details (history) ---
    const [results, setResults] = React.useState(null);          // { rows, total, winner }
    const [resultsLoading, setResultsLoading] = React.useState(false);
    const [resultsError, setResultsError] = React.useState("");

    const PIE_COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f97316", "#22c55e", "#e11d48", "#0ea5e9"];


    // helpers
    const startOfToday = React.useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);

    const fmtDate = (value) => {
        if (!value) return "-";
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? "-" : d.toLocaleDateString();
    };

    // supports either e.positions [] or e.position (single)
    const toPositionLabel = (e) => {
        if (Array.isArray(e?.positions) && e.positions.length) {
            return e.positions.map((p) => p?.description).filter(Boolean).join(", ");
        }
        if (e?.position?.description) return e.position.description;
        return "—";
    };

    const totalCandidates = (e) =>
        Array.isArray(e?.candidates) ? e.candidates.length : 0;

    const isEndedBeforeToday = (e) => {
        const ed = e?.endDate ? new Date(e.endDate) : null;
        return ed ? ed.getTime() < startOfToday.getTime() : false;
    };

    const sortElections = (arr) => {
        // newest by startDate desc; tie by createdAt desc
        return [...arr].sort((a, b) => {
            const sa = a?.startDate ? new Date(a.startDate).getTime() : 0;
            const sb = b?.startDate ? new Date(b.startDate).getTime() : 0;
            if (sb !== sa) return sb - sa;
            const ca = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
            const cb = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
            return cb - ca;
        });
    };

    // date-window live check
    const isLiveByDates = (e) => {
        const now = Date.now();
        const s = e?.startDate ? new Date(e.startDate).getTime() : 0;
        const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
        return s && ed && now >= s && now <= ed;
    };

    // ended by time
    const isEnded = (e) => {
        const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
        return !!ed && Date.now() > ed;
    };

    // ✅ Effective "live" based on status first, then dates
    const isLive = (e) => {
        if (e?.status === 'stopped' || e?.status === 'ended') return false;
        if (e?.status === 'started' || e?.status === 'live') return true;
        return isLiveByDates(e); // fallback if status missing
    };

    // ✅ Start is allowed when NOT ended and NOT live
    const canStart = (e) => !isEndedStatus(e) && !isLive(e);

    const canStop = (e) => isLive(e);

    // fetch elections
    const refresh = React.useCallback(async () => {
        try {
            setLoading(true);
            const res = await authFetch("/api/admin/elections");
            if (!res.ok) throw new Error("Failed to fetch elections");
            const data = await res.json();
            setElections(Array.isArray(data) ? sortElections(data) : []);
            setError(null);
        } catch (err) {
            setError(err.message || "Error loading elections");
        } finally {
            setLoading(false);
            setTimeout(() => setLoadedUI(true), 60);
        }
    }, []);
    React.useEffect(() => { refresh(); }, [refresh]);


    const isEndedStatus = (e) => ['completed', 'ended', 'closed'].includes(e?.status);

    // derived lists
    const latestList = React.useMemo(
        () =>
            elections.filter((e) => !isEndedStatus(e) && !isEndedBeforeToday(e)),
        [elections, startOfToday]
    );

    const historyList = React.useMemo(
        () =>
            elections.filter((e) => isEndedStatus(e) || isEndedBeforeToday(e)),
        [elections, startOfToday]
    );

    // carousel helpers
    const max = latestList.length;
    const prev = () => setSlide((s) => (s - 1 + max) % max);
    const next = () => setSlide((s) => (s + 1) % max);
    React.useEffect(() => { if (slide > max - 1) setSlide(0); }, [max, slide]);

    // status badge
    const StatusBadge = ({ e }) => {
        const now = Date.now();
        const s = e?.startDate ? new Date(e.startDate).getTime() : 0;
        const ed = e?.endDate ? new Date(e.endDate).getTime() : 0;
        let label = 'Scheduled';
        let cls = 'bg-indigo-50 text-indigo-700 border border-indigo-200';

        if (e?.status === 'stopped') {
            label = 'Stopped';
            cls = 'bg-amber-50 text-amber-800 border border-amber-200';
        } else if (e?.status === 'completed' || e?.status === 'ended' || (ed && now > ed)) {
            label = 'Ended';
            cls = 'bg-gray-50 text-gray-700 border border-gray-200';
        } else if (e?.status === 'live' || e?.status === 'started' || (s && ed && now >= s && now <= ed)) {
            label = 'Live';
            cls = 'bg-green-50 text-green-800 border border-green-200';
        }

        return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full ${cls}`}>{label}</span>;
    };



    const notifyElectionChange = () => {
        // lightweight broadcast for same-tab listeners
        window.dispatchEvent(new Event('elections:changed'));
    };
    // actions

    const handleStart = async (id) => {
        const r = await authFetch(`/api/admin/elections/${id}/start`, { method: 'PUT' });
        if (!r.ok) { adminToast(await r.text(), 'error'); return; }
        await refresh();
        adminToast('Election started', 'success');
        window.dispatchEvent(new Event('elections:changed'));
    };

    const handleStop = async (id) => {
        const r = await authFetch(`/api/admin/elections/${id}/stop`, { method: 'PUT' });
        if (!r.ok) { adminToast(await r.text(), 'error'); return; }
        await refresh();
        adminToast('Election stopped', 'success');
        window.dispatchEvent(new Event('elections:changed'));
    };

    const handleEnd = async (id) => {
        if (!window.confirm("Do you really want to end this election? This cannot be undone.")) return;

        // optimistic status flip (optional)
        setElections(prev => prev.map(e => e._id === id ? { ...e, status: 'completed', endDate: new Date().toISOString() } : e));

        const r = await authFetch(`/api/admin/elections/${id}/end`, { method: "PUT" });
        if (!r.ok) {
            alert(await r.text());
            await refresh();
            return;
        }

        // pull latest with winner included
        await refresh();

        // notify homepage to refetch its public list
        window.dispatchEvent(new Event('elections:changed'));
    };




    const handleDelete = async (id) => {
        if (!window.confirm('Delete this election? This cannot be undone.')) return;
        const r = await authFetch(`/api/admin/elections/${id}`, { method: 'DELETE' });
        if (!r.ok) { adminToast(await r.text(), 'error'); return; }
        await refresh();
        adminToast('Election deleted', 'success');
        window.dispatchEvent(new Event('elections:changed'));
    };

    const handleEditSave = async () => {
        if (!editElection) return;
        const payload = {
            title: editElection.title,
            startDate: editElection.startDate,
            endDate: editElection.endDate,
            description: editElection.description || ''
        };
        const r = await authFetch(`/api/admin/elections/${editElection._id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        });
        if (!r.ok) { adminToast(await r.text(), 'error'); return; }
        setEditElection(null);
        await refresh();
        adminToast('Election updated', 'success');
        window.dispatchEvent(new Event('elections:changed'));
    };

    // open History details (optional enrichment from /details)
    const openDetails = async (e) => {
        setDetailsElection({ ...e });
        setDetailsLoading(true);
        setDetailsError("");

        // reset results box
        setResults(null);
        setResultsLoading(true);
        setResultsError("");

        try {
            // optional enrichment if your backend supports it
            const res = await authFetch(`/api/admin/elections/${e._id}/details`);
            if (res.ok) {
                const full = await res.json();
                setDetailsElection(full || e);
            } else {
                setDetailsElection(e);
            }
        } catch (err) {
            setDetailsElection(e);
            setDetailsError(err.message || "Failed to load details");
        } finally {
            setDetailsLoading(false);
        }

        // fetch results (votes per candidate)
        try {
            const r = await authFetch(`/api/admin/elections/${e._id}/results`);
            if (!r.ok) throw new Error(await r.text());
            const data = await r.json(); // { rows:[{candidateId,name,votes}], winner }
            const total = Array.isArray(data.rows) ? data.rows.reduce((a, b) => a + (b.votes || 0), 0) : 0;
            const rows = (data.rows || []).map(row => ({
                ...row,
                percent: total ? +(row.votes * 100 / total).toFixed(2) : 0
            }));
            setResults({ rows, total, winner: data.winner || null });
        } catch (err) {
            setResultsError(err.message || "Failed to load results");
        } finally {
            setResultsLoading(false);
        }
    };


    const winnerText = (el) => {
        if (!el) return "—";
        if (el.winnerName) return el.winnerParty ? `${el.winnerName} (${el.winnerParty})` : el.winnerName;
        if (el.winner && typeof el.winner === "string") return el.winner;

        // winnerCandidateId → resolve from candidates array
        if (el.winnerCandidateId && Array.isArray(el.candidates)) {
            const c = el.candidates.find(x => String(x?._id) === String(el.winnerCandidateId));
            if (c) {
                const name = [c.firstname, c.lastname].filter(Boolean).join(" ") || c.name || "—";
                const party = c.partyName || c.party || "";
                return party ? `${name} (${party})` : name;
            }
        }
        return "—";
    };


    // Latest card
    const ElectionCard = ({ e, index }) => (
        <div
            className={`relative bg-white border border-gray-200 rounded-2xl p-5 shadow-sm
                  hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 ease-out
                  ${loadedUI ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}
            style={{ transitionDelay: `${index * 60}ms` }}
        >
            <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-gray-900">{e.title || "Untitled Election"}</h3>
                <StatusBadge e={e} />
            </div>
            <p className="mt-1 text-sm text-gray-600">{toPositionLabel(e)}</p>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                <div>
                    <p className="text-gray-500">Start</p>
                    <p className="font-medium text-gray-800">{fmtDate(e.startDate)}</p>
                </div>
                <div>
                    <p className="text-gray-500">End</p>
                    <p className="font-medium text-gray-800">{fmtDate(e.endDate)}</p>
                </div>
                <div>
                    <p className="text-gray-500">Candidates</p>
                    <p className="font-medium text-gray-800">{totalCandidates(e)}</p>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setSelectedElection(e)}
                    className="px-3 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 text-sm transition"
                >
                    View Candidates
                </button>

                <button
                    type="button"
                    onClick={() => setEditElection({ ...e })}
                    className="px-3 py-1.5 rounded-md bg-amber-600 text-white hover:bg-amber-700 text-sm transition"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => handleStart(e._id)}
                    disabled={!canStart(e)}
                    className={`px-3 py-1.5 rounded-md text-white text-sm transition ${canStart(e) ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"
                        }`}
                >
                    Start
                </button>

                <button
                    type="button"
                    onClick={() => handleStop(e._id)}
                    disabled={!isLive(e)}
                    className={`px-3 py-1.5 rounded-md text-white text-sm transition ${!isLive(e) ? "bg-rose-300 cursor-not-allowed" : "bg-rose-600 hover:bg-rose-700"
                        }`}
                >
                    Stop
                </button>

                <button
                    type="button"
                    onClick={() => handleEnd(e._id)}
                    disabled={e?.status === 'completed' || e?.status === 'stopped'}
                    className={`px-3 py-1.5 rounded-md text-white text-sm transition ${(e?.status === 'completed' || e?.status === 'stopped')
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-gray-800 hover:bg-gray-900'
                        }`}
                >
                    End Election
                </button>


                <button
                    type="button"
                    onClick={() => handleDelete(e._id)}
                    className="px-3 py-1.5 rounded-md bg-gray-700 text-white hover:bg-gray-800 text-sm transition"
                >
                    Delete
                </button>
            </div>
        </div>
    );
    // --- Toasts (reuse same tiny system) ---
    const AdminToastHost = () => {
        const [toasts, setToasts] = React.useState([]);
        React.useEffect(() => {
            const onShow = (e) => {
                const { message, type = 'info' } = e.detail || {};
                const id = Date.now() + Math.random();
                setToasts((prev) => [...prev, { id, message, type }]);
                setTimeout(() => {
                    setToasts((prev) => prev.filter((t) => t.id !== id));
                }, 2500);
            };
            window.addEventListener('toast:show', onShow);
            return () => window.removeEventListener('toast:show', onShow);
        }, []);
        return (
            <div className="fixed top-4 right-4 z-[1000] space-y-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`px-4 py-2 rounded-lg shadow text-white ${t.type === 'success'
                            ? 'bg-emerald-600'
                            : t.type === 'error'
                                ? 'bg-rose-600'
                                : 'bg-slate-800'
                            }`}
                    >
                        {t.message}
                    </div>
                ))}
            </div>
        );
    };

    const adminToast = (message, type = 'info') =>
        window.dispatchEvent(new CustomEvent('toast:show', { detail: { message, type } }));

    // load states
    if (loading) return <div className="p-6 text-gray-600 animate-pulse">Loading Elections...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;

    return (
        <div
            className={`px-6 pb-6 pt-0 bg-gray-50 min-h-screen flex-1 overflow-visible ${loadedUI ? "opacity-100" : "opacity-0"
                } transition-opacity duration-500`}
        >
            <AdminToastHost />
            {/* header */}
            <div className="flex items-center justify-between mb-6 max-w-6xl mx-auto">
                <button
                    onClick={() => setActiveMenuItem("Election Title")}
                    className="flex items-center text-gray-600 hover:text-gray-800 transition"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" /> Back to Election List
                </button>
            </div>

            {/* ----- Latest with view switcher + animations ----- */}
            <div className="max-w-6xl mx-auto mb-10">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xl font-semibold text-gray-800">Latest Elections</h2>
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1">
                        {["grid", "carousel", "list"].map((m) => (
                            <button
                                key={m}
                                onClick={() => setViewMode(m)}
                                className={`px-3 py-1.5 text-sm rounded-md ${viewMode === m ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"
                                    }`}
                            >
                                {m[0].toUpperCase() + m.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {latestList.length === 0 ? (
                    <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-10 text-center text-gray-500">
                        No upcoming or ongoing elections.
                    </div>
                ) : (
                    <>
                        {/* GRID */}
                        {viewMode === "grid" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                {latestList.map((e, i) => (
                                    <ElectionCard key={e._id} e={e} index={i} />
                                ))}
                            </div>
                        )}

                        {/* CAROUSEL */}
                        {viewMode === "carousel" && (
                            <div className="relative">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-sm text-gray-600">Showing {slide + 1} of {max}</p>
                                    <div className="flex gap-2">
                                        <button onClick={prev} className="px-3 py-1.5 rounded-md border text-sm hover:bg-gray-100">Prev</button>
                                        <button onClick={next} className="px-3 py-1.5 rounded-md border text-sm hover:bg-gray-100">Next</button>
                                    </div>
                                </div>
                                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                                    <div className="p-5">
                                        {(() => {
                                            const e = latestList[slide];
                                            return (
                                                <div className="relative bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <h3 className="text-lg font-semibold text-gray-900">{e.title || "Untitled Election"}</h3>
                                                        <StatusBadge e={e} />
                                                    </div>
                                                    <p className="mt-1 text-sm text-gray-600">{toPositionLabel(e)}</p>

                                                    <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                                                        <div><p className="text-gray-500">Start</p><p className="font-medium text-gray-800">{fmtDate(e.startDate)}</p></div>
                                                        <div><p className="text-gray-500">End</p><p className="font-medium text-gray-800">{fmtDate(e.endDate)}</p></div>
                                                        <div><p className="text-gray-500">Candidates</p><p className="font-medium text-gray-800">{totalCandidates(e)}</p></div>
                                                    </div>

                                                    <div className="mt-5 flex flex-wrap gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedElection(e)}
                                                            className="px-3 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 text-sm transition"
                                                        >
                                                            View Candidates
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setEditElection({ ...e })}
                                                            className="px-3 py-1.5 rounded-md bg-amber-600 text-white hover:bg-amber-700 text-sm transition"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleStart(e._id)}
                                                            disabled={!canStart(e)}
                                                            className={`px-3 py-1.5 rounded-md text-white text-sm transition ${canStart(e) ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"
                                                                }`}
                                                        >
                                                            Start
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleStop(e._id)}
                                                            disabled={!isLive(e)}
                                                            className={`px-3 py-1.5 rounded-md text-white text-sm transition ${!isLive(e) ? "bg-rose-300 cursor-not-allowed" : "bg-rose-600 hover:bg-rose-700"
                                                                }`}
                                                        >
                                                            Stop
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleEnd(e._id)}
                                                            disabled={e?.status === 'completed' || e?.status === 'stopped'}
                                                            className={`px-3 py-1.5 rounded-md text-white text-sm transition ${(e?.status === 'completed' || e?.status === 'stopped')
                                                                ? 'bg-gray-300 cursor-not-allowed'
                                                                : 'bg-gray-800 hover:bg-gray-900'
                                                                }`}
                                                        >
                                                            End Election
                                                        </button>


                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(e._id)}
                                                            className="px-3 py-1.5 rounded-md bg-gray-700 text-white hover:bg-gray-800 text-sm transition"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* LIST */}
                        {viewMode === "list" && (
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 divide-y">
                                {latestList.map((e, i) => (
                                    <details key={e._id} className="group">
                                        <summary className="list-none cursor-pointer p-4 flex items-center justify-between hover:bg-gray-50">
                                            <div className="flex items-center gap-3">
                                                <StatusBadge e={e} />
                                                <div>
                                                    <p className="font-semibold text-gray-900">{e.title || "Untitled Election"}</p>
                                                    <p className="text-sm text-gray-600">{toPositionLabel(e)}</p>
                                                </div>
                                            </div>
                                            <svg className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </summary>

                                        <div className="px-4 pb-4">
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                                                <div><p className="text-gray-500">Start</p><p className="font-medium">{fmtDate(e.startDate)}</p></div>
                                                <div><p className="text-gray-500">End</p><p className="font-medium">{fmtDate(e.endDate)}</p></div>
                                                <div><p className="text-gray-500">Candidates</p><p className="font-medium">{totalCandidates(e)}</p></div>
                                            </div>

                                            <div className="mt-5 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={(ev) => { ev.stopPropagation(); setSelectedElection(e); }}
                                                    className="px-3 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 text-sm transition"
                                                >
                                                    View Candidates
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(ev) => { ev.stopPropagation(); setEditElection({ ...e }); }}
                                                    className="px-3 py-1.5 rounded-md bg-amber-600 text-white hover:bg-amber-700 text-sm transition"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(ev) => { ev.stopPropagation(); handleStart(e._id); }}
                                                    disabled={!canStart(e)}
                                                    className={`px-3 py-1.5 rounded-md text-white text-sm transition ${canStart(e) ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"
                                                        }`}
                                                >
                                                    Start
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(ev) => { ev.stopPropagation(); handleStop(e._id); }}
                                                    disabled={!isLive(e)}
                                                    className={`px-3 py-1.5 rounded-md text-white text-sm transition ${!isLive(e) ? "bg-rose-300 cursor-not-allowed" : "bg-rose-600 hover:bg-rose-700"
                                                        }`}
                                                >
                                                    Stop
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleEnd(e._id)}
                                                    disabled={e?.status === 'completed' || e?.status === 'stopped'}
                                                    className={`px-3 py-1.5 rounded-md text-white text-sm transition ${(e?.status === 'completed' || e?.status === 'stopped')
                                                        ? 'bg-gray-300 cursor-not-allowed'
                                                        : 'bg-gray-800 hover:bg-gray-900'
                                                        }`}
                                                >
                                                    End Election
                                                </button>


                                                <button
                                                    type="button"
                                                    onClick={(ev) => { ev.stopPropagation(); handleDelete(e._id); }}
                                                    className="px-3 py-1.5 rounded-md bg-gray-700 text-white hover:bg-gray-800 text-sm transition"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </details>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ----- HISTORY with Details button ----- */}
            <div className="max-w-6xl mx-auto">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Election History</h2>

                {historyList.length === 0 ? (
                    <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-6 text-center text-gray-500">
                        No finished elections yet.
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-x-auto transition-transform duration-500 ease-out">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left  text-xs font-medium text-gray-500 uppercase">Position(s)</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total Candidates</th>
                                    <th className="px-6 py-3 text-left  text-xs font-medium text-gray-500 uppercase">Election Title</th>
                                    <th className="px-6 py-3 text-left  text-xs font-medium text-gray-500 uppercase">Start Date</th>
                                    <th className="px-6 py-3 text-left  text-xs font-medium text-gray-500 uppercase">End Date</th>
                                    <th className="px-6 py-3 text-left  text-xs font-medium text-gray-500 uppercase">Winner</th>

                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                                {historyList.map((e, i) => (
                                    <tr
                                        key={e._id}
                                        className={`${loadedUI ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"} transition-all duration-500`}
                                        style={{ transitionDelay: `${i * 40}ms` }}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{toPositionLabel(e)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">{totalCandidates(e)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{e.title || "Untitled Election"}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{fmtDate(e.startDate)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{fmtDate(e.endDate)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {winnerText(e)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                                            <button
                                                onClick={() => openDetails(e)}
                                                className="px-3 py-1.5 rounded-md bg-slate-800 text-white hover:bg-slate-900 text-sm transition"
                                            >
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ----- Modals ----- */}
            {selectedElection && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-[fadeIn_.15s_ease-out_forwards]">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl border border-gray-200 animate-[popIn_.18s_ease-out_forwards]">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h3 className="text-xl font-semibold text-gray-800">Candidates</h3>
                            <button onClick={() => setSelectedElection(null)} className="p-2 rounded-md hover:bg-gray-100">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 max-h-[70vh] overflow-auto">
                            {Array.isArray(selectedElection.candidates) && selectedElection.candidates.length ? (
                                <ul className="space-y-3">
                                    {selectedElection.candidates.map((c) => {
                                        if (!c) return null;
                                        const name = [c.firstname, c.lastname].filter(Boolean).join(" ") || c.fullname || c.name || "Unknown";
                                        return <li key={c._id || name} className="text-sm text-gray-800">{name}</li>;
                                    })}
                                </ul>
                            ) : <p className="text-sm text-gray-600">No candidates found.</p>}
                        </div>
                    </div>
                </div>
            )}

            {editElection && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-[fadeIn_.15s_ease-out_forwards]">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg border border-gray-200 animate-[popIn_.18s_ease-out_forwards]">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h3 className="text-lg font-semibold text-gray-800">Edit Election</h3>
                            <button onClick={() => setEditElection(null)} className="p-2 rounded-md hover:bg-gray-100">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
                                <input
                                    className="w-full border rounded-md px-3 py-2"
                                    value={editElection.title || ""}
                                    onChange={(e) => setEditElection({ ...editElection, title: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        className="w-full border rounded-md px-3 py-2"
                                        value={editElection.startDate ? new Date(editElection.startDate).toISOString().slice(0, 10) : ""}
                                        onChange={(e) => setEditElection({ ...editElection, startDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        className="w-full border rounded-md px-3 py-2"
                                        value={editElection.endDate ? new Date(editElection.endDate).toISOString().slice(0, 10) : ""}
                                        onChange={(e) => setEditElection({ ...editElection, endDate: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                                <textarea
                                    className="w-full border rounded-md px-3 py-2"
                                    rows={3}
                                    value={editElection.description || ""}
                                    onChange={(e) => setEditElection({ ...editElection, description: e.target.value })}
                                />
                            </div>
                            <div className="pt-2 flex justify-end gap-3">
                                <button onClick={() => setEditElection(null)} className="px-4 py-2 rounded-md border">Cancel</button>
                                <button onClick={handleEditSave} className="px-4 py-2 rounded-md text-white bg-blue-600 hover:bg-blue-700">Save Changes</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {detailsElection && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-[fadeIn_.15s_ease-out_forwards]">
                    <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-200 animate-[popIn_.18s_ease-out_forwards]">
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h3 className="text-lg font-semibold text-gray-800">Election Details</h3>
                            <button onClick={() => setDetailsElection(null)} className="p-2 rounded-md hover:bg-gray-100">
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="px-6 py-5 max-h-[70vh] overflow-auto">
                            {detailsLoading && <div className="text-gray-600 animate-pulse">Loading details…</div>}
                            {(!detailsLoading && detailsError) && <div className="text-red-600">{detailsError}</div>}

                            {(!detailsLoading && !detailsError) && (
                                <>
                                    <div className="mb-4">
                                        <div className="text-2xl font-bold text-gray-900">{detailsElection.title || "Untitled Election"}</div>
                                        <div className="text-sm text-gray-600">{toPositionLabel(detailsElection)}</div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                        <div><p className="text-gray-500">Start Date</p><p className="font-medium">{fmtDate(detailsElection.startDate)}</p></div>
                                        <div><p className="text-gray-500">End Date</p><p className="font-medium">{fmtDate(detailsElection.endDate)}</p></div>
                                        <div><p className="text-gray-500">Total Candidates</p><p className="font-medium">{totalCandidates(detailsElection)}</p></div>
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-gray-500 text-sm">Winner</p>

                                        {detailsElection?.winnerName || detailsElection?.winnerCandidateId ? (
                                            <div className="mt-2 flex items-center gap-3">
                                                {detailsElection?.winnerPhoto ? (
                                                    <img
                                                        src={detailsElection.winnerPhoto}
                                                        alt={detailsElection.winnerName || "Winner"}
                                                        className="w-10 h-10 rounded-full object-cover border"
                                                    />
                                                ) : null}
                                                <div>
                                                    <p className="font-semibold text-gray-900">
                                                        {winnerText(detailsElection)}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-gray-700">—</p>
                                        )}
                                    </div>


                                    {detailsElection.description && (
                                        <div className="mt-4">
                                            <p className="text-gray-500 text-sm">Description</p>
                                            <p className="text-gray-800">{detailsElection.description}</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t flex justify-end">
                            <button onClick={() => setDetailsElection(null)} className="px-4 py-2 rounded-md border hover:bg-gray-50">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* small keyframes for modal animations */}
            <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes popIn  { from { transform: scale(.98); opacity: 0 } to { transform: scale(1); opacity: 1 } }
      `}</style>
        </div>
    );
};





const AddElectionPage = ({ setActiveMenuItem }) => {
    const [formData, setFormData] = useState({
        title: "",
        position: "",
        candidates: [],
        startDate: "",
        endDate: "",
    });

    const [allPositions, setAllPositions] = useState([]);
    const [allCandidates, setAllCandidates] = useState([]);
    const [notification, setNotification] = useState({ message: "", type: "" });
    const [loading, setLoading] = useState(false);

    // Fetch positions & candidates
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [positionsRes, candidatesRes] = await Promise.all([
                    authFetch("/api/admin/positions"),
                    authFetch("/api/admin/candidates"),
                ]);
                if (!positionsRes.ok || !candidatesRes.ok)
                    throw new Error("Failed to fetch form data");

                const positionsData = await positionsRes.json();
                const candidatesData = await candidatesRes.json();
                setAllPositions(positionsData);
                setAllCandidates(candidatesData);
            } catch (err) {
                showNotification(err.message || "Could not load data.", "error");
            }
        };
        fetchData();
    }, []);

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification({ message: "", type: "" }), 5000);
    };

    // Handle single field change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    // Handle multi-select for candidates
    const handleCandidateMultiChange = (e) => {
        const selected = Array.from(e.target.selectedOptions).map((opt) => opt.value);
        setFormData((prev) => ({ ...prev, candidates: selected }));
    };

    // Submit form
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (
            !formData.title ||
            !formData.position ||
            !formData.startDate ||
            !formData.endDate ||
            formData.candidates.length === 0
        ) {
            showNotification("All fields are required.", "error");
            return;
        }

        setLoading(true);
        try {
            const res = await authFetch("/api/admin/elections", {
                method: "POST",
                body: JSON.stringify(formData),
            });
            if (!res.ok) throw new Error("Failed to create election");

            showNotification("Election created successfully!", "success");
            setTimeout(() => setActiveMenuItem("Election Title"), 1000);
        } catch (err) {
            showNotification(err.message, "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Notification
                message={notification.message}
                type={notification.type}
                onDismiss={() => setNotification({ message: "", type: "" })}
            />

            <div className="p-6 bg-gray-50 min-h-screen flex-1 overflow-visible">
                <div className="flex items-center justify-between mb-6 max-w-3xl mx-auto">
                    <button
                        onClick={() => setActiveMenuItem("Election Title")}
                        className="flex items-center text-gray-600 hover:text-gray-800 transition"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Election List
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-3xl mx-auto border border-gray-200 overflow-visible">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                        Create New Election
                    </h2>
                    <p className="text-gray-500 mb-6 text-sm">
                        Fill out the details below to schedule a new election event.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Election Title */}
                        <div>
                            <div className="mb-1 text-sm font-medium text-gray-900">
                                Election Title
                            </div>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                                placeholder="Enter election title"
                                required
                            />
                        </div>

                        {/* Position (single select) */}
                        <div>
                            <div className="mb-1 text-sm font-medium text-gray-900">
                                Position
                            </div>
                            <select
                                name="position"
                                value={formData.position}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm bg-white"
                                required
                            >
                                <option value="">Select a position</option>
                                {allPositions.map((p) => (
                                    <option key={p._id} value={p._id}>
                                        {p.description || p.name || "Untitled Position"}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <div className="mb-1 text-sm font-medium text-gray-900">
                                    Start Date
                                </div>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                                />
                            </div>
                            <div>
                                <div className="mb-1 text-sm font-medium text-gray-900">
                                    End Date
                                </div>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 p-3 shadow-sm"
                                />
                            </div>
                        </div>

                        {/* ✅ Candidates (multi-select dropdown, like Position) */}
                        <div>
                            <div className="mb-1 text-sm font-medium text-gray-900">
                                Candidates
                            </div>
                            <select
                                name="candidates"
                                multiple
                                value={formData.candidates}
                                onChange={handleCandidateMultiChange}
                                className="w-full rounded-lg border border-gray-300 p-3 shadow-sm bg-white h-40"
                                required
                            >
                                {allCandidates.map((c) => (
                                    <option key={c._id} value={c._id}>
                                        {`${c.firstname || ""} ${c.lastname || ""}`.trim() ||
                                            c.name ||
                                            "Unnamed Candidate"}
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                                Hold Ctrl/Cmd (or Shift) to select multiple candidates.
                            </p>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg flex items-center shadow-lg"
                            >
                                <PlusIcon className="w-5 h-5 mr-2" />
                                {loading ? "Saving..." : "Save Election"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};


/* ----------------------------------------------------------------------------
   Main Dashboard
---------------------------------------------------------------------------- */
const Admindashboard = () => {
    const { user, logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeMenuItem, setActiveMenuItem] = useState("Dashboard");
    const [stats, setStats] = useState({ positions: 0, candidates: 0, voters: 0, votes: 0 });
    const [loadingStats, setLoadingStats] = useState(true);
    const [editingVoterId, setEditingVoterId] = useState(null);
    const [editingPositionId, setEditingPositionId] = useState(null);
    const [editingCandidateId, setEditingCandidateId] = useState(null);
    useEffect(() => {
        const fetchStats = async () => {
            setLoadingStats(true);
            try {
                const res = await authFetch("/api/admin/dashboard-stats");
                if (!res.ok) throw new Error("Failed to fetch stats");
                setStats(await res.json());
            } catch (error) {
                console.error("Could not fetch dashboard stats:", error);
            } finally {
                setLoadingStats(false);
            }
        };
        if (activeMenuItem === "Dashboard") fetchStats();
    }, [activeMenuItem]);
    const navigateToEditPosition = (positionId) => {
        setEditingPositionId(positionId);
        setActiveMenuItem('Edit Position');
    };
    // ... inside the Admindashboard component

    const navigateToEditCandidate = (candidateId) => {
        setEditingCandidateId(candidateId);
        setActiveMenuItem('Edit Candidate');
    };
    const handleLogout = () => {
        if (window.confirm("Are you sure you want to log out?")) {
            logout("You have been successfully logged out.");
        }
    };
    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const dashboardData = [
        { id: 1, title: "No. of Positions", value: stats.positions, icon: <HomeIcon className="w-8 h-8" />, bgColor: "bg-blue-500", navTo: "Positions" },
        { id: 2, title: "No. of Candidates", value: stats.candidates, icon: <UsersIcon className="w-8 h-8" />, bgColor: "bg-green-500", navTo: "Candidates" },
        { id: 3, title: "Total Voters", value: stats.voters, icon: <UsersIcon className="w-8 h-8" />, bgColor: "bg-orange-500", navTo: "Voters" },
    ];
    const renderContent = () => {
        switch (activeMenuItem) {
            case "Dashboard":
                return (
                    <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 px-6 pb-6 pt-0">
                        {loadingStats ? (
                            <p>Loading statistics...</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                {dashboardData.map((card) => (
                                    <div
                                        key={card.id}
                                        className={`${card.bgColor} text-white rounded-lg shadow-md p-6 flex flex-col justify-between cursor-pointer hover:opacity-90 transition-opacity`}
                                        onClick={() => setActiveMenuItem(card.navTo)}
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-5xl font-bold">{card.value}</span>
                                            <div className="p-2 rounded-full bg-white bg-opacity-20">{card.icon}</div>
                                        </div>
                                        <h3 className="text-lg font-medium mt-2">{card.title}</h3>
                                    </div>
                                ))}
                            </div>
                        )}
                    </main>
                );
            case "User Requests":
                return <UserRequestsPage setActiveMenuItem={setActiveMenuItem} />;
            case "Votes":
                return <VotesPage />;
            case "Positions":
                return <PositionsPage setActiveMenuItem={setActiveMenuItem} onEditPosition={navigateToEditPosition} />;
            case "Edit Position":
                return <EditPositionPage positionId={editingPositionId} setActiveMenuItem={setActiveMenuItem} />;
            case 'New Position':
                return <AddPositionPage setActiveMenuItem={setActiveMenuItem} />;
            case "Voters":
                return <VotersPage onEditVoter={navigateToEditVoter} setActiveMenuItem={setActiveMenuItem} />;
            case 'Edit Voter':
                return <EditVoterPage voterId={editingVoterId} setActiveMenuItem={setActiveMenuItem} />;
            case "Candidates":
                return <CandidatesPage setActiveMenuItem={setActiveMenuItem} onEditCandidate={navigateToEditCandidate} />;
            case "Edit Candidate":
                return <EditCandidatePage candidateId={editingCandidateId} setActiveMenuItem={setActiveMenuItem} />;

            case "Election Title":
                return <ElectionTitlePage setActiveMenuItem={setActiveMenuItem} />;
            case 'Add Election':
                return <AddElectionPage setActiveMenuItem={setActiveMenuItem} />;
            case "Add Candidate":
                return <AddCandidatePage setActiveMenuItem={setActiveMenuItem} />;
            default:
                return (
                    <main className="flex-1 px-6 pb-6 pt-0">
                        <h2 className="text-2xl font-semibold">Welcome!</h2>
                    </main>
                );
        }
    };


    // ... inside the Admindashboard component

    const navigateToEditVoter = (voterId) => {
        setEditingVoterId(voterId);
        setActiveMenuItem('Edit Voter');
    };

    return (
        <div className="flex h-screen bg-gray-100 font-inter">
            <aside
                className={`bg-gray-800 text-white w-64 space-y-6 py-7 px-2 absolute inset-y-0 left-0 transform ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    } md:relative md:translate-x-0 transition duration-200 ease-in-out z-50`}
            >
                <div className="flex items-center justify-between px-4">
                    <h1 className="text-2xl font-semibold">VotingSystem</h1>
                    <button onClick={toggleSidebar} className="md:hidden text-white focus:outline-none">
                        <MenuIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="flex items-center px-4 mt-6">
                    <img
                        src={`https://placehold.co/40x40/000000/FFFFFF?text=${user?.name?.charAt(0) || "A"}`}
                        alt="User Avatar"
                        className="w-10 h-10 rounded-full border-2 border-gray-400"
                    />
                    <div className="ml-3">
                        <p className="font-medium text-lg">{user?.name || "Admin"}</p>
                    </div>
                </div>
                <nav className="mt-8">
                    <div className="px-4 text-gray-400 text-xs uppercase tracking-wider mb-2">REPORTS</div>
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Dashboard" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Dashboard")}>
                        <HomeIcon className="w-5 h-5 mr-3" /> Dashboard
                    </a>
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Votes" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Votes")}>
                        <BarChart2Icon className="w-5 h-5 mr-3" /> Votes
                    </a>
                    <div className="px-4 text-gray-400 text-xs uppercase tracking-wider mt-6 mb-2">MANAGE</div>
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Voters" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Voters")}>
                        <UsersIcon className="w-5 h-5 mr-3" /> Voters
                    </a>
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Add Election" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Add Election")}>
                        <PlusIcon className="w-5 h-5 mr-3" /> Add Election
                    </a>
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Positions" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Positions")}>
                        <CheckSquareIcon className="w-5 h-5 mr-3" /> Positions
                    </a>
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Candidates" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Candidates")}>
                        <UsersIcon className="w-5 h-5 mr-3" /> Candidates
                    </a>
                    <div className="px-4 text-gray-400 text-xs uppercase tracking-wider mt-6 mb-2">SETTINGS</div>
                    {/* <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Ballot Position" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Ballot Position")}>
                        <SettingsIcon className="w-5 h-5 mr-3" /> Ballot Position
                    </a> */}
                    <a href="#" className={`flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white ${activeMenuItem === "Election Title" ? "bg-gray-700 text-white" : ""}`} onClick={() => setActiveMenuItem("Election Title")}>
                        <SettingsIcon className="w-5 h-5 mr-3" /> Election Title
                    </a>
                    <div className="px-4 text-gray-400 text-xs uppercase tracking-wider mt-6 mb-2">ACCOUNT</div>
                    <a href="#" className="flex items-center py-2 px-4 rounded-md text-gray-300 hover:bg-gray-700 hover:text-white" onClick={handleLogout}>
                        <LogOutIcon className="w-5 h-5 mr-3" /> Logout
                    </a>
                </nav>
            </aside>
            <div className="flex-1 flex flex-col overflow-y-auto">
                <header className="flex items-center justify-between bg-white shadow-md p-4 sticky top-0 z-10">
                    <div className="flex items-center">
                        <button onClick={toggleSidebar} className="text-gray-600 focus:outline-none md:hidden mr-4">
                            <MenuIcon className="w-6 h-6" />
                        </button>
                        <h2 className="text-2xl font-semibold text-gray-800">{activeMenuItem}</h2>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-600 text-sm hidden sm:block">Home / {activeMenuItem}</span>
                    </div>
                </header>
                {renderContent()}
            </div>
        </div>
    );
};
export default Admindashboard;





