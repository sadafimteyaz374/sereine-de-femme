import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api, { resolveImageUrl } from "../../../config/api";

const OCCASIONS = ["Wedding", "Festive", "Office / Daily wear", "Party / Evening out", "Casual outing", "Anniversary / Date"];
const COLORS = ["Gold", "Rose Gold", "Silver", "Pearl / White", "Emerald Green", "Ruby Red", "Sapphire Blue", "Pastel"];

export default function AIStylist() {
    const navigate = useNavigate();

    const [occasion, setOccasion] = useState("");
    const [color, setColor] = useState("");
    const [category, setCategory] = useState("");
    const [budget, setBudget] = useState("");
    const [notes, setNotes] = useState("");

    const [loading, setLoading] = useState(false);
    const [fetchingProfile, setFetchingProfile] = useState(true);
    const [error, setError] = useState("");
    const [styleSummary, setStyleSummary] = useState("");
    const [results, setResults] = useState(null); 

    useEffect(() => {
        const fetchCustomerPreferences = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    setFetchingProfile(false);
                    return;
                }

                const { data } = await api.get("/style/user-preferences", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (data) {
                    // Pre-fill fields if user has defaults or past history stored in DB
                    if (data.preferredColor) setColor(data.preferredColor);
                    if (data.preferredBudget) setBudget(data.preferredBudget);
                    if (data.frequentCategory) setCategory(data.frequentCategory);
                    if (data.styleNotes) setNotes(data.styleNotes);
                }
            } catch (err) {
                console.error("Could not load customer style profile:", err);
            } finally {
                setFetchingProfile(false);
            }
        };

        fetchCustomerPreferences();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        setResults(null);

        try {
            const token = localStorage.getItem("token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            const { data } = await api.post("/style/recommend", {
                occasion,
                color,
                category,
                budget: budget ? Number(budget) : undefined,
                notes,
            }, { headers });

            setStyleSummary(data.styleSummary || "");
            setResults(data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Our AI stylist is taking a break — please try again in a moment."
            );
        } finally {
            setLoading(false);
        }
    };

    const hasPreference = occasion || color || category || budget || notes;

    return (
        <div className="min-h-screen bg-gradient-to-b from-brand-cream via-white to-white">
            {/* Hero */}
            <div className="relative overflow-hidden bg-brand-ink text-white">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,var(--color-brand-gold)_0%,transparent_45%),radial-gradient(circle_at_80%_0%,var(--color-brand-rose)_0%,transparent_40%)]" />
                <div className="relative max-w-5xl mx-auto px-6 py-16 sm:py-20 text-center">
                    <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-brand-gold-light border border-brand-gold/40 rounded-full px-4 py-1.5">
                        ✨ AI Personal Stylist
                    </span>
                    <h1 className="mt-6 font-brand-serif text-4xl sm:text-5xl font-semibold leading-tight">
                        Find your perfect piece,
                        <br className="hidden sm:block" /> styled just for you.
                    </h1>
                    <p className="mt-4 text-white/70 max-w-xl mx-auto text-sm sm:text-base">
                        {fetchingProfile ? "Loading your customized style profile..." : "Tailored recommendations based on your preferences, past choices, and occasion."}
                    </p>
                </div>
            </div>

            {/* Form Card */}
            <div className="max-w-3xl mx-auto px-6 -mt-10 relative z-10">
                <form
                    onSubmit={handleSubmit}
                    className="admin-card p-6 sm:p-8 space-y-6 shadow-xl shadow-brand-ink/5 bg-white rounded-2xl"
                >
                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
                                Occasion
                            </label>
                            <select
                                value={occasion}
                                onChange={(e) => setOccasion(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition"
                            >
                                <option value="">Any occasion</option>
                                {OCCASIONS.map((o) => (
                                    <option key={o} value={o}>{o}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
                                Preferred tone / color
                            </label>
                            <select
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition"
                            >
                                <option value="">Any color</option>
                                {COLORS.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
                                Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition"
                            >
                                <option value="">Any category</option>
                                <option value="Rings">Rings</option>
                                <option value="Necklaces">Necklaces</option>
                                <option value="Earrings">Earrings</option>
                                <option value="Bracelets">Bracelets</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
                                Budget (max, in ₹)
                            </label>
                            <input
                                type="number"
                                min="0"
                                placeholder="e.g. 5000"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs uppercase tracking-[0.2em] text-zinc-500 mb-2">
                            Anything else? (optional)
                        </label>
                        <textarea
                            rows={2}
                            placeholder="e.g. minimal, statement piece, matches a red saree..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !hasPreference}
                        className="btn-primary w-full py-3.5 rounded-xl text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 bg-black text-white font-medium"
                    >
                        {loading ? (
                            <>
                                <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                Curating your style...
                            </>
                        ) : (
                            "✨ Get My Recommendations"
                        )}
                    </button>

                    {error && (
                        <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-4 py-3">
                            {error}
                        </p>
                    )}
                </form>
            </div>

            {/* Results */}
            <div className="max-w-6xl mx-auto px-6 py-14">
                {styleSummary && (
                    <div className="text-center mb-10">
                        <p className="font-brand-serif italic text-xl sm:text-2xl text-brand-ink max-w-2xl mx-auto">
                            “{styleSummary}”
                        </p>
                        <div className="mt-4 mx-auto h-px w-16 bg-brand-gold" />
                    </div>
                )}

                {results && results.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
                        {results.map((product) => (
                            <div
                                key={product._id}
                                onClick={() => navigate(`/product/${product._id}`)}
                                className="group cursor-pointer"
                            >
                                <div className="relative overflow-hidden rounded-2xl bg-zinc-100 aspect-square">
                                    <img
                                        src={resolveImageUrl(product.imageURL)}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-brand-ink/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur text-[10px] uppercase tracking-widest text-brand-ink px-2.5 py-1 rounded-full">
                                        AI Pick
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <h3 className="font-brand-serif text-sm sm:text-base text-brand-ink truncate">
                                        {product.name}
                                    </h3>
                                    <p className="text-brand-gold text-sm font-medium mt-0.5">
                                        ₹{product.price?.toLocaleString("en-IN")}
                                    </p>
                                    {product.reason && (
                                        <p className="text-xs text-zinc-500 mt-1.5 leading-snug line-clamp-2">
                                            {product.reason}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {results && results.length === 0 && !error && (
                    <p className="text-center text-zinc-500 text-sm">
                        No matches found — try widening your preferences.
                    </p>
                )}

                {!results && !loading && (
                    <p className="text-center text-zinc-400 text-sm">
                        Fill in your preferences above and let our AI curate looks for you.
                    </p>
                )}
            </div>
        </div>
    );
}