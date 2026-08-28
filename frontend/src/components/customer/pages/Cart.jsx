import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../../config/api";

export default function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchTokenAndUserId = () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return null;
            const tokenPayload = JSON.parse(atob(token.split('.')[1]));
            const activeUserId = tokenPayload.id || tokenPayload._id || tokenPayload.userId;
            return { token, userId: activeUserId };
        } catch (err) {
            console.error("Token parsing exception:", err);
            return null;
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);

        const loadCartData = async () => {
            const authData = fetchTokenAndUserId();
            if (!authData || !authData.token || !authData.userId) {
                navigate('/login');
                return;
            }

            try {
                const apiResponse = await axios.get(`${API_BASE_URL}/api/cart/${authData.userId}`, {
                    headers: {
                        Authorization: `Bearer ${authData.token}`
                    }
                });

                const fetchedItems = apiResponse.data.items || [];
                setCartItems(fetchedItems);
            } catch (err) {
                console.error("Failed fetching user cart items:", err.response?.data || err.message);
                setError("Unable to load cart right now. Please check back later.");
            } finally {
                setLoading(false);
            }
        };

        loadCartData();
    }, [navigate]);

    const handleQuantityChange = async (targetProductId, updatedQuantity) => {
        const authData = fetchTokenAndUserId();
        if (!authData) return;

        try {
            await axios.post(`${API_BASE_URL}/api/cart/add`,
                { userId: authData.userId, productId: targetProductId, quantity: Number(updatedQuantity) },
                { headers: { Authorization: `Bearer ${authData.token}` } }
            );

            setCartItems(currentItems => currentItems.map(item => {
                const productRef = item.productId || item.product;
                const matchedId = productRef?._id || productRef;
                if (matchedId === targetProductId) {
                    return { ...item, quantity: Number(updatedQuantity) };
                }
                return item;
            }));
        } catch (err) {
            console.error("Quantity adjustment failed:", err);
            alert("Failed to modify quantity. Try again.");
        }
    };

    const handleRemoveFromCart = async (targetProductId) => {
        const authData = fetchTokenAndUserId();
        if (!authData) return;

        try {
            await axios.post(`${API_BASE_URL}/api/cart/remove`, 
                { productId: targetProductId, userId: authData.userId },
                { headers: { Authorization: `Bearer ${authData.token}` } }
            );

            setCartItems(currentItems => currentItems.filter(item => {
                const productRef = item.productId || item.product;
                const matchedId = productRef?._id || productRef;
                return matchedId !== targetProductId;
            }));
        } catch (err) {
            console.error("Item removal failed:", err);
            alert("Could not remove item from cart.");
        }
    };

    const handleProductClick = useCallback((targetProductId) => {
        if (targetProductId) {
            navigate(`/product/${targetProductId}`);
        }
    }, [navigate]);

    const subtotal = useMemo(() => {
        return cartItems.reduce((acc, item) => {
            const productObj = item.productId || item.product || {};
            const itemPrice = productObj.price || 0;
            const quantityVal = item.quantity || 1;
            return acc + (itemPrice * quantityVal);
        }, 0);
    }, [cartItems]);

    const totalDeliveryCharge = useMemo(() => {
        return cartItems.reduce((acc, item) => acc + 20 * (item.quantity || 1), 0);
    }, [cartItems]);

    const finalTotal = useMemo(() => {
        return subtotal + totalDeliveryCharge;
    }, [subtotal, totalDeliveryCharge]);

    const handleBuyNowAll = async () => {
        if (cartItems.length === 0) return;
        const authData = fetchTokenAndUserId();
        if (!authData) return;

        try {
            const checkoutResponse = await axios.post(`${API_BASE_URL}/api/orders/create-from-cart`, 
                { userId: authData.userId },
                { headers: { Authorization: `Bearer ${authData.token}` } }
            );

            if (checkoutResponse.data.success) {
                navigate('/BuyNow', {
                    state: {
                        cartItems: checkoutResponse.data.items,
                        subtotal,
                        totalDeliveryCharge,
                        finalTotal,
                        isDirectBuy: false
                    }
                });
            }
        } catch (err) {
            console.error("Checkout process error:", err.response?.data || err.message);
            alert(err.response?.data?.message || "Proceeding to checkout failed.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center text-xs tracking-[0.3em] uppercase text-zinc-400 animate-pulse">
                    Loading Cart...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center text-red-500 text-xs tracking-wider font-medium">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col items-center mb-12">
                <h2 className="text-3xl sm:text-4xl font-serif font-light tracking-widest text-zinc-900 uppercase mb-3">
                    Shopping Cart
                </h2>
                <div className="w-12 h-[1px] bg-zinc-400"></div>
            </div>

            {cartItems.length === 0 ? (
                <div className="text-center py-20 bg-zinc-50 border border-zinc-200 rounded-lg max-w-xl mx-auto px-6">
                    <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] mb-6">
                        Your shopping cart is empty.
                    </p>
                    <Link 
                        to="/" 
                        className="bg-zinc-900 text-white text-xs uppercase tracking-[0.25em] px-8 py-3.5 inline-block hover:bg-black transition-all"
                    >
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Products Grid: Increased card width (max-w-[320px]) and image container height (h-80) with object-contain */}
                    <div className="flex flex-wrap justify-center gap-6">
                        {cartItems.map((item, index) => {
                            const productObj = item.productId || item.product || {};
                            const currentProductId = productObj._id || item._id;
                            const imagePath = productObj.imageURL || productObj.image || productObj.img || "";
                            
                            let computedImageUrl = "https://placehold.co/400x400?text=No+Image";
                            if (imagePath) {
                                computedImageUrl = imagePath.startsWith('http') ? imagePath : `${API_BASE_URL}/${imagePath.replace(/^\/+/, '')}`;
                            }

                            const productPrice = productObj.price || 0;
                            const productQuantity = item.quantity || 1;

                            return (
                                <div 
                                    key={currentProductId || index} 
                                    className="bg-white border border-zinc-200 overflow-hidden shadow-sm flex flex-col justify-between w-full sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] max-w-[320px]"
                                >
                                    <div>
                                        <div 
                                            onClick={() => handleProductClick(currentProductId)}
                                            className="w-full h-80 bg-zinc-50 cursor-pointer overflow-hidden relative flex items-center justify-center p-3"
                                        >
                                            <img 
                                                src={computedImageUrl} 
                                                alt={productObj.name || "Product"} 
                                                className="w-full h-full object-contain object-center hover:scale-105 transition-transform duration-300"
                                                onError={(e) => { e.target.src = "https://placehold.co/400x400?text=Error"; }}
                                            />
                                        </div>

                                        <div className="p-4">
                                            <div className="flex justify-between items-start mb-2 gap-2">
                                                <h3 
                                                    onClick={() => handleProductClick(currentProductId)}
                                                    className="font-medium text-xs tracking-widest uppercase text-zinc-900 cursor-pointer hover:underline line-clamp-1"
                                                    title={productObj.name}
                                                >
                                                    {productObj.name}
                                                </h3>
                                                <button 
                                                    onClick={() => handleRemoveFromCart(currentProductId)}
                                                    className="text-zinc-400 hover:text-red-600 text-[10px] uppercase tracking-wider transition-colors flex-shrink-0"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                            <p className="text-zinc-700 font-semibold text-sm mb-3">
                                                ₹{productPrice}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-4 pt-0 border-t border-zinc-100 mt-2">
                                        <div className="flex items-center justify-between pt-3">
                                            <div className="flex items-center gap-1.5">
                                                <label className="text-[10px] uppercase tracking-wider text-zinc-500">Qty:</label>
                                                <select 
                                                    value={productQuantity} 
                                                    onChange={(e) => handleQuantityChange(currentProductId, e.target.value)}
                                                    className="border border-zinc-300 bg-white px-2 py-0.5 text-xs text-zinc-800 focus:outline-none focus:border-black"
                                                >
                                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                                        <option key={num} value={num}>{num}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <span className="text-xs font-medium text-zinc-900">
                                                ₹{productPrice * productQuantity}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Order Summary & Payment Section at the Bottom */}
                    <div className="bg-zinc-50 border border-zinc-200 p-6 sm:p-8 max-w-xl mx-auto space-y-6 shadow-sm">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-900 border-b border-zinc-200 pb-3 text-center">
                            Order Summary
                        </h3>

                        <div className="space-y-3 text-xs text-zinc-600">
                            <div className="flex justify-between">
                                <span>Bag Subtotal</span>
                                <span className="font-medium text-zinc-900">₹{subtotal}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Delivery Charges (₹20 per item)</span>
                                <span className="font-medium text-zinc-900">₹{totalDeliveryCharge}</span>
                            </div>
                            <div className="border-t border-zinc-200 pt-3 flex justify-between text-sm font-semibold text-zinc-900">
                                <span>Total Amount</span>
                                <span>₹{finalTotal}</span>
                            </div>
                        </div>

                        <button 
                            onClick={handleBuyNowAll}
                            className="w-full bg-black text-white py-4 text-xs uppercase tracking-[0.2em] hover:bg-zinc-800 transition-colors font-medium shadow-sm"
                        >
                            Proceed to Checkout / Payment
                        </button>

                        <p className="text-[10px] text-zinc-400 text-center uppercase tracking-wider">
                            Secure checkout guaranteed
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}