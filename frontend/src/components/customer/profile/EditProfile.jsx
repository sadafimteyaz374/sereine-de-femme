import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../../config/api";
import { ArrowLeft, User, Mail, Phone, Globe, Briefcase, MapPin, Edit3, Save, X } from "lucide-react";

export default function EditProfile() {
    const [user, setUser] = useState({
        name: "",
        email: "",
        phone: "",
        gender: "",
        language: "",
        occupation: "",
        city: "",
        state: "",
        pincode: "",
        address: ""
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetchProfile = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login");
                return;
            }

            try {
                const response = await axios.get(`${API_BASE_URL}/api/profile/user`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const userData = response.data.user || response.data;
                setUser({
                    name: userData.name || "",
                    email: userData.email || "",
                    phone: userData.phone || "",
                    gender: userData.gender || "",
                    language: userData.language || "",
                    occupation: userData.occupation || "",
                    city: userData.city || "",
                    state: userData.state || "",
                    pincode: userData.pincode || "",
                    address: userData.address || ""
                });
            } catch (error) {
                console.error("Error fetching profile:", error);
                if (error.response?.status === 401) {
                    localStorage.clear();
                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        setSaving(true);
        try {
            await axios.put(`${API_BASE_URL}/api/profile/update`, {
                phone: user.phone,
                gender: user.gender,
                language: user.language,
                occupation: user.occupation,
                city: user.city,
                state: user.state,
                pincode: user.pincode,
                address: user.address
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert("Profile updated successfully!");
            navigate("/profile"); 
        } catch (error) {
            console.error("Update error:", error);
            alert(error.response?.data?.message || "Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-50 text-zinc-900 flex items-center justify-center">
                <div className="flex flex-col items-center space-y-3">
                    <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-zinc-400 font-medium">Loading Profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900 selection:bg-zinc-900 selection:text-white">
            
            {/* Top Navigation Header */}
            <header className="border-b border-zinc-200/80 px-6 md:px-16 py-5 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20">
                <button 
                    onClick={() => navigate("/profile")}
                    className="group flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-900 transition-colors font-medium"
                >
                    <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                    <span>Back to Profile</span>
                </button>
                <h1 className="text-xs uppercase tracking-[0.3em] font-semibold text-zinc-900 hidden sm:block">
                    Edit Account
                </h1>
                <div className="w-16"></div>
            </header>

            {/* Main Form Container */}
            <main className="max-w-4xl mx-auto px-6 py-12 md:py-16 space-y-10">
                
                <div className="bg-white border border-zinc-200/80 rounded-2xl p-8 md:p-12 shadow-sm">
                    <div className="mb-8 pb-6 border-b border-zinc-100">
                        <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 block mb-1.5 font-medium">
                            Modify Details
                        </span>
                        <h2 className="text-xl font-medium tracking-[0.1em] uppercase text-zinc-900">
                            Edit Profile
                        </h2>
                    </div>

                    <form onSubmit={handleUpdate} className="space-y-8">
                        
                        {/* Section: Fixed Information */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] uppercase tracking-[0.25em] text-zinc-400 font-semibold">
                                Account Identification (Fixed)
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">Full Name</label>
                                    <div className="relative flex items-center">
                                        <User size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            value={user.name} 
                                            disabled
                                            className="w-full bg-zinc-50/80 border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-500 cursor-not-allowed select-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">Email Address</label>
                                    <div className="relative flex items-center">
                                        <Mail size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="email" 
                                            value={user.email} 
                                            disabled
                                            className="w-full bg-zinc-50/80 border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-500 cursor-not-allowed select-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Editable Information */}
                        <div className="space-y-4 pt-4 border-t border-zinc-100">
                            <h4 className="text-[10px] uppercase tracking-[0.25em] text-zinc-400 font-semibold">
                                Personal & Location Information
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">Phone Number</label>
                                    <div className="relative flex items-center">
                                        <Phone size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            name="phone" 
                                            value={user.phone} 
                                            onChange={handleChange}
                                            placeholder="Enter phone number"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">Gender</label>
                                    <div className="relative flex items-center">
                                        <User size={16} className="absolute left-4 text-zinc-400" />
                                        <select 
                                            name="gender" 
                                            value={user.gender} 
                                            onChange={handleChange}
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors appearance-none cursor-pointer"
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">Language Spoken</label>
                                    <div className="relative flex items-center">
                                        <Globe size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            name="language" 
                                            value={user.language} 
                                            onChange={handleChange}
                                            placeholder="e.g. English, Hindi"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">Occupation</label>
                                    <div className="relative flex items-center">
                                        <Briefcase size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            name="occupation" 
                                            value={user.occupation} 
                                            onChange={handleChange}
                                            placeholder="e.g. Designer, Engineer"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">City</label>
                                    <div className="relative flex items-center">
                                        <MapPin size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            name="city" 
                                            value={user.city} 
                                            onChange={handleChange}
                                            placeholder="Enter city"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">State</label>
                                    <div className="relative flex items-center">
                                        <MapPin size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            name="state" 
                                            value={user.state} 
                                            onChange={handleChange}
                                            placeholder="Enter state"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">Pincode</label>
                                    <div className="relative flex items-center">
                                        <MapPin size={16} className="absolute left-4 text-zinc-400" />
                                        <input 
                                            type="text" 
                                            name="pincode" 
                                            value={user.pincode} 
                                            onChange={handleChange}
                                            placeholder="Enter pincode"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-600 mb-2 font-medium">Address</label>
                                    <div className="relative">
                                        <MapPin size={16} className="absolute left-4 top-4 text-zinc-400" />
                                        <textarea 
                                            name="address" 
                                            value={user.address} 
                                            onChange={handleChange}
                                            rows="3"
                                            placeholder="Enter full address"
                                            className="w-full bg-white border border-zinc-200 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors resize-none"
                                        ></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-zinc-100">
                            <button 
                                type="submit"
                                disabled={saving}
                                className="group flex-1 flex items-center justify-center gap-2 bg-zinc-900 text-white text-xs uppercase tracking-[0.2em] py-4 px-8 hover:bg-zinc-800 transition-all duration-300 disabled:bg-zinc-300 font-medium rounded-xl shadow-sm cursor-pointer"
                            >
                                <Save size={15} className="transition-transform group-hover:scale-110" />
                                <span>{saving ? "Saving Changes..." : "Save Changes"}</span>
                            </button>
                            <button 
                                type="button"
                                onClick={() => navigate("/profile")}
                                className="group flex-1 flex items-center justify-center gap-2 border border-zinc-200 bg-white text-zinc-700 text-xs uppercase tracking-[0.2em] py-4 px-8 hover:border-zinc-900 hover:text-zinc-900 transition-all duration-300 font-medium rounded-xl shadow-sm cursor-pointer"
                            >
                                <X size={15} className="transition-transform group-hover:rotate-90" />
                                <span>Cancel</span>
                            </button>
                        </div>

                    </form>
                </div>

            </main>
        </div>
    );
}