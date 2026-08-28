import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import Randomp from "./Randomp";
import { API_BASE_URL, resolveImageUrl } from "../../../config/api";
import { Heart, ShoppingBag, Check } from "lucide-react";

export default function ProductDetails(){
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isWhislisted, setIsWhislisted] = useState(false);
    const [cart, setCart] = useState(false);

    const {id} = useParams();
    const navigate = useNavigate();

    useEffect(()=> {
        window.scrollTo(0, 0);

        const fetchProductAndStatus = async() => {
            setLoading(true);
            try {
                // 1. Product details fetch
                const response = await axios.get(`${API_BASE_URL}/api/products/${id}`);
                const prodData = response.data.data || response.data;
                setProduct(prodData);

                // 2. Token check & fallback userId extraction from JWT token
                const token = localStorage.getItem("token");
                let userId = localStorage.getItem("userId");

                if (token) {
                    if (!userId) {
                        try {
                            const payload = JSON.parse(atob(token.split('.')[1]));
                            userId = payload.id || payload._id || payload.userId;
                        } catch (e) {
                            console.log("Error parsing token for userId:", e);
                        }
                    }

                    if (userId) {
                        // Cart status check
                        try {
                            const cartResponse = await axios.get(`${API_BASE_URL}/api/cart/${userId}`, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            const cartItems = cartResponse.data.items || cartResponse.data.cart?.items || [];
                            const isInCart = cartItems.some(
                                (item) => (item.productId?._id || item.productId)?.toString() === prodData._id?.toString()
                            );
                            setCart(isInCart);
                        } catch (err) {
                            console.log("Cart check error:", err.response?.data || err.message);
                        }

                        // Wishlist status check
                        try {
                            const wishlistResponse = await axios.get(`${API_BASE_URL}/api/wishlist`, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            const wishlistItems = wishlistResponse.data.items || wishlistResponse.data.wishlist || wishlistResponse.data || [];
                            const isInWishlist = wishlistItems.some(
                                (item) => (item.productId?._id || item.productId || item._id)?.toString() === prodData._id?.toString()
                            );
                            setIsWhislisted(isInWishlist);
                        } catch (err) {
                            console.log("Wishlist check error:", err.response?.data || err.message);
                        }
                    }
                }
            }
            catch(error){
                console.error("Error fetching product:", error);
            }
            finally{
                setLoading(false);
            }
        };

        fetchProductAndStatus();
    }, [id]);

    const handleWishlist = async () => {
        const token = localStorage.getItem("token");
        if(!token){
            navigate('/login');
            return;
        }

        try {
            if (isWhislisted) {
                await axios.delete(`${API_BASE_URL}/api/wishlist/remove/${product._id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setIsWhislisted(false);
                alert("Product removed from wishlist!");
            } else {
                await axios.post(`${API_BASE_URL}/api/wishlist/add`, 
                    { productId: product._id },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setIsWhislisted(true);
                alert("Product added to wishlist successfully!");
            }
        } catch (error) {
            console.error("Wishlist error:", error);
            alert(error.response?.data?.message || "Failed to update wishlist");
        }
    };

    const handleCrt = async () => {
        const token = localStorage.getItem("token");
        if(!token){
            navigate('/login');
            return;
        }

        let userId = localStorage.getItem("userId");
        if (!userId && token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                userId = payload.id || payload._id || payload.userId;
            } catch (e) {
                console.log(e);
            }
        }

        try {
            if (cart) {
                await axios.delete(`${API_BASE_URL}/api/cart/remove/${product._id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setCart(false);
                alert("Product removed from cart!");
            } else {
                await axios.post(`${API_BASE_URL}/api/cart/add`, 
                    { productId: product._id, quantity: 1, userId: userId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setCart(true);
                alert("Product added to cart successfully!");
            }
        } catch (error) {
            console.error("Cart error:", error);
            alert(error.response?.data?.message || "Failed to update cart");
        }
    };

    const handleBuyNow = async() => {
        try{
            const token = localStorage.getItem('token');
            if(!token){
                navigate('/login');
                return;
            }

            const payload = JSON.parse(atob(token.split('.')[1]));
            const userId = payload.id || payload._id || payload.userId;
            const response = await axios.post(`${API_BASE_URL}/api/orders/create-direct`,
                {userId, productId: product._id, quantity: 1},
                {headers :
                    {Authorization: `Bearer ${token}`}
                }
            );

            if(response.data.success){
                const singleItem = response.data.item;
                const itemPrice = singleItem.productId.price || 0;
                const qty = singleItem.quantity || 1;

                const subtotal = itemPrice * qty;
                const totalDeliveryCharge = 20 * qty;
                const finalTotal = subtotal + totalDeliveryCharge;

                navigate('/BuyNow', {
                    state: {
                        cartItems: [singleItem],
                        subtotal,
                        totalDeliveryCharge,
                        finalTotal,
                        isDirectBuy: true
                    }
                });
            }
        }
        catch(err){
            console.error("Direct buy error : ", err.response?.data || err.message);
            alert(err.response?.data?.message || "Could not proceed to direct checkout");
        }
    };

    if(loading){
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center bg-white">
                <div className="w-5 h-5 border border-zinc-900 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 font-light">Loading...</p>
            </div>
        );
    }

    if(!product){
        return (
            <div className="min-h-[70vh] flex items-center justify-center bg-white">
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-800 font-medium">Product not found.</p>
            </div>
        );
    }

    return (
        <div className="bg-white text-zinc-900 min-h-screen py-16 px-6 md:px-16 selection:bg-zinc-900 selection:text-white">
            <div className="max-w-7xl mx-auto">
                
                {/* Main Product Section */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center mb-24">
                    
                    {/* Product Image Box */}
<div className="lg:col-span-6 bg-white rounded-2xl border border-zinc-100 flex items-center justify-center relative group min-h-[500px] p-8">
    <img 
        src={resolveImageUrl(product.imageURL || product.image)}
        onError={(e) => { e.target.src = "https://placehold.co/600x600?text=No+Image"; }}
        alt={product.name}
        className="w-full h-full object-contain object-center max-h-[480px] transition-transform duration-700 ease-out group-hover:scale-105"
    />
</div>

                    {/* Product Details Info */}
                    <div className="lg:col-span-6 flex flex-col justify-center">
                        <span className="text-[10px] uppercase tracking-[0.35em] text-zinc-400 mb-3 font-light">
                            {product.category || "Collection"}
                        </span>
                        
                        <h1 className="text-3xl md:text-4xl font-serif font-light uppercase tracking-wider mb-6 text-zinc-900 leading-snug">
                            {product.name}
                        </h1>

                        <div className="mb-8">
                            <span className="text-2xl md:text-3xl font-light tracking-wide text-zinc-900">
                                ₹{product.price?.toLocaleString()}
                            </span>
                        </div>

                        <div className="border-t border-b border-zinc-100 py-6 mb-8">
                            <p className="text-sm md:text-base text-zinc-600 font-light leading-relaxed tracking-wide">
                                {product.description}
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={handleBuyNow}
                                className="flex-1 bg-zinc-900 text-white py-4 px-6 text-xs uppercase tracking-[0.25em] font-medium hover:bg-zinc-800 transition-all duration-300 rounded-xl"
                            >
                                Buy Now 
                            </button>

                            <button        
                                onClick={handleWishlist}
                                className={`w-14 h-14 rounded-xl border transition-all duration-300 flex items-center justify-center ${
                                    isWhislisted 
                                        ? "border-rose-200 bg-rose-50/50 text-rose-500" 
                                        : "border-zinc-200 hover:border-zinc-900 text-zinc-800 bg-white"
                                }`}
                                title="Wishlist"
                            >
                                <Heart size={20} className={isWhislisted ? "fill-rose-500 text-rose-500" : "stroke-[1.5]"} />
                            </button>

                           <button 
                                onClick={handleCrt}
                                className={`w-14 h-14 rounded-xl border transition-all duration-300 flex items-center justify-center ${
                                    cart 
                                        ? "border-emerald-200 bg-emerald-50/50 text-emerald-600" 
                                        : "border-zinc-200 hover:border-zinc-900 text-zinc-800 bg-white"
                                }`}
                                title="Cart"
                           >
                                {cart ? (
                                    <Check size={20} className="stroke-[2] text-emerald-600" />
                                ) : (
                                    <ShoppingBag size={20} className="stroke-[1.5]" />
                                )}
                           </button>
                        </div>
                    </div>
                </div>
                
                {/* Specifications Section */}
                <div className="border-t border-zinc-100 py-16 mb-20 flex flex-col items-center w-full">
                    <h3 className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 mb-10 font-light text-center">
                        Product Specifications
                    </h3>
                    
                    <div className="w-full max-w-3xl bg-[#fafafa] border border-zinc-100 rounded-2xl p-8 md:p-10 space-y-5 text-sm md:text-base text-zinc-700 font-light">
                        <div className="border-b border-zinc-200/60 pb-4 flex justify-between items-center">
                            <span className="font-medium text-zinc-400 uppercase text-[10px] tracking-widest">Product Name</span>
                            <span className="text-zinc-900 font-normal text-right">{product.name}</span>
                        </div>
                        <div className="border-b border-zinc-200/60 pb-4 flex justify-between items-center">
                            <span className="font-medium text-zinc-400 uppercase text-[10px] tracking-widest">Category</span>
                            <span className="text-zinc-900 font-normal text-right">{product.category || "N/A"}</span>
                        </div>
                        <div className="border-b border-zinc-200/60 pb-4 flex justify-between items-center">
                            <span className="font-medium text-zinc-400 uppercase text-[10px] tracking-widest">Price</span>
                            <span className="text-zinc-900 font-normal text-right">₹{product.price?.toLocaleString()}</span>
                        </div>
                        <div className="border-b border-zinc-200/60 pb-4 flex justify-between items-center">
                            <span className="font-medium text-zinc-400 uppercase text-[10px] tracking-widest">Material</span>
                            <span className="text-zinc-900 font-normal text-right">{product.material || "Standard"}</span>
                        </div>
                        <div className="pt-2 flex flex-col gap-2">
                            <span className="font-medium text-zinc-400 uppercase text-[10px] tracking-widest">Description</span>
                            <span className="text-zinc-600 font-light leading-relaxed">{product.description || "No description available."}</span>
                        </div>
                    </div>
                </div>
                
                {/* Related / Random Products */}
                <div className="pt-12 border-t border-zinc-100">
                    <Randomp currentProductId={id}/>
                </div>

            </div>
        </div>
    );
}