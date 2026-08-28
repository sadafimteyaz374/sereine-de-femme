import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../../config/api";
import { User, Phone, MapPin, Globe, Briefcase, ChevronRight, Package, Heart, ShoppingBag, HelpCircle, LogOut, Edit3, ArrowLeft } from "lucide-react";

export default function Profile() {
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
                console.error("Error fetching profile:", error.response?.data || error.message);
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

    const handleLogout = () => {
        localStorage.clear();
        navigate("/");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-50 text-zinc-900 flex items-center justify-center">
                <div className="flex flex-col items-center space-y-3">
                    <div className="w-5 h-5 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] tracking-[0.3em] uppercase text-zinc-400 font-medium">Loading Account...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900 selection:bg-zinc-900 selection:text-white">
            
            {/* Top Navigation Header */}
            <header className="border-b border-zinc-200/80 px-6 md:px-16 py-5 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20">
                <button 
                    onClick={() => navigate("/")}
                    className="group flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-900 transition-colors font-medium"
                >
                    <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                    <span>Store</span>
                </button>
                <h1 className="text-xs uppercase tracking-[0.3em] font-semibold text-zinc-900 hidden sm:block">
                    My Account
                </h1>
                <div className="w-16"></div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12 md:py-16 space-y-10">
                
                {/* User About Section */}
                <div className="bg-white border border-zinc-200/80 rounded-2xl p-8 md:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-zinc-900 text-white flex items-center justify-center text-xl font-serif tracking-widest shrink-0 shadow-md">
                            {user.name ? user.name.charAt(0).toUpperCase() : <User size={24} className="stroke-[1.5]" />}
                        </div>
                        <div>
                            <h2 className="text-base font-medium tracking-[0.15em] uppercase text-zinc-900 mb-1">
                                {user.name || "Valued Customer"}
                            </h2>
                            <p className="text-xs text-zinc-500 tracking-wide font-light">
                                {user.email || "No email provided"}
                            </p>
                        </div>
                    </div>
                    <button 
                        onClick={() => navigate("/editProfile")}
                        className="group flex items-center gap-2 text-xs uppercase tracking-[0.2em] bg-zinc-900 text-white px-6 py-3.5 hover:bg-zinc-800 transition-all duration-300 font-medium rounded-xl shadow-sm w-full sm:w-auto justify-center"
                    >
                        <Edit3 size={14} className="transition-transform group-hover:rotate-12" />
                        <span>Edit Profile</span>
                    </button>
                </div>

                {/* Additional Profile Details Divs */}
                <div className="bg-white border border-zinc-200/80 rounded-2xl p-8 md:p-10 space-y-6 shadow-sm">
                    <h3 className="text-xs uppercase tracking-[0.25em] text-zinc-400 font-semibold border-b border-zinc-100 pb-4">
                        Personal & Location Details
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <Phone size={13} className="text-zinc-400" /> Phone
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.phone || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <User size={13} className="text-zinc-400" /> Gender
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.gender || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <Globe size={13} className="text-zinc-400" /> Language
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.language || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <Briefcase size={13} className="text-zinc-400" /> Occupation
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.occupation || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <MapPin size={13} className="text-zinc-400" /> City
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.city || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <MapPin size={13} className="text-zinc-400" /> State
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.state || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <MapPin size={13} className="text-zinc-400" /> Pincode
                            </span>
                            <p className="text-sm text-zinc-800 font-normal">{user.pincode || "Not specified"}</p>
                        </div>

                        <div className="bg-zinc-50/50 border border-zinc-100 rounded-xl p-5 sm:col-span-2 lg:col-span-2 transition-all hover:border-zinc-200">
                            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-2 font-medium">
                                <MapPin size={13} className="text-zinc-400" /> Address
                            </span>
                            <p className="text-sm text-zinc-800 font-normal leading-relaxed">{user.address || "Not specified"}</p>
                        </div>
                    </div>
                </div>

                {/* Middle Options Section */}
                <div className="bg-white border border-zinc-200/80 rounded-2xl divide-y divide-zinc-100 shadow-sm overflow-hidden">
                    <div 
                        onClick={() => navigate("/orders")} 
                        className="group p-6 text-xs uppercase tracking-[0.2em] font-medium text-zinc-900 hover:bg-zinc-50/80 cursor-pointer flex justify-between items-center transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <Package size={16} className="text-zinc-400 transition-colors group-hover:text-zinc-900" />
                            <span>Orders</span>
                        </div>
                        <ChevronRight size={16} className="text-zinc-400 transition-transform group-hover:translate-x-1" />
                    </div>

                    <div 
                        onClick={() => navigate("/wishlist")} 
                        className="group p-6 text-xs uppercase tracking-[0.2em] font-medium text-zinc-900 hover:bg-zinc-50/80 cursor-pointer flex justify-between items-center transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <Heart size={16} className="text-zinc-400 transition-colors group-hover:text-zinc-900" />
                            <span>Wishlist</span>
                        </div>
                        <ChevronRight size={16} className="text-zinc-400 transition-transform group-hover:translate-x-1" />
                    </div>

                    <div 
                        onClick={() => navigate("/cart")} 
                        className="group p-6 text-xs uppercase tracking-[0.2em] font-medium text-zinc-900 hover:bg-zinc-50/80 cursor-pointer flex justify-between items-center transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <ShoppingBag size={16} className="text-zinc-400 transition-colors group-hover:text-zinc-900" />
                            <span>Cart</span>
                        </div>
                        <ChevronRight size={16} className="text-zinc-400 transition-transform group-hover:translate-x-1" />
                    </div>

                    <div 
                        onClick={() => navigate("/HelpCenter")} 
                        className="group p-6 text-xs uppercase tracking-[0.2em] font-medium text-zinc-900 hover:bg-zinc-50/80 cursor-pointer flex justify-between items-center transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <HelpCircle size={16} className="text-zinc-400 transition-colors group-hover:text-zinc-900" />
                            <span>Help Center</span>
                        </div>
                        <ChevronRight size={16} className="text-zinc-400 transition-transform group-hover:translate-x-1" />
                    </div>
                </div>

                {/* Logout Button Section */}
                <div className="pt-2">
                    <button 
                        onClick={handleLogout}
                        className="group w-full flex items-center justify-center gap-2 border border-rose-200 bg-rose-50/30 text-rose-600 text-xs uppercase tracking-[0.2em] py-4 hover:bg-rose-600 hover:text-white transition-all duration-300 font-medium rounded-xl shadow-sm"
                    >
                        <LogOut size={15} className="transition-transform group-hover:-translate-x-1" />
                        <span>Logout</span>
                    </button>
                </div>

            </main>
        </div>
    );
}