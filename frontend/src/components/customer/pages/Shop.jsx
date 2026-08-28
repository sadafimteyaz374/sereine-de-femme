import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import api, { resolveImageUrl } from "../../../config/api";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const searchQuery = queryParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(searchQuery);

  // Sync search input if URL changes externally
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Fetch products based on searchQuery
  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = "/products/all";

        if (searchQuery) {
          url = "/products/search?q=" + encodeURIComponent(searchQuery);
        }

        const response = await api.get(url);

        if (response.data.success) {
          const productList = response.data.products || response.data.data || [];
          setProducts(productList);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchQuery]);

  // LIVE SEARCH / DEBOUNCE EFFECT: Type karte hi automatically search trigger ho jayega
  useEffect(() => {
    // Agar input khali ho ya same query ho toh kuch na karein
    if (searchInput === searchQuery) return;

    const timer = setTimeout(() => {
      if (searchInput.trim()) {
        navigate(`/shop?search=${encodeURIComponent(searchInput.trim())}`, { replace: true });
      } else if (searchQuery) {
        navigate("/shop", { replace: true });
      }
    }, 400); // 400ms ka delay taaki bar-bar API call na ho

    return () => clearTimeout(timer);
  }, [searchInput, searchQuery, navigate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    navigate("/shop?search=" + encodeURIComponent(searchInput.trim()));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="text-xs uppercase tracking-[0.3em] text-zinc-400 animate-pulse">
          Loading Curated Pieces...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-12 px-6 max-w-[92rem] mx-auto">
      <div className="flex flex-col items-center mb-16 text-center">
        <h1 className="text-3xl md:text-4xl font-serif font-light tracking-widest text-zinc-900 uppercase mb-3">
          {searchQuery ? "Search Results for \"" + searchQuery + "\"" : "The Collection"}
        </h1>
        <div className="w-12 h-[1px] bg-zinc-400 mb-4"></div>
        {searchQuery && (
          <p className="text-xs uppercase tracking-widest text-zinc-500 mb-6">
            Found {products.length} matching piece{products.length === 1 ? "" : "s"}
          </p>
        )}

        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-3 bg-zinc-100 border border-zinc-200 px-4 py-2.5 rounded-full w-64 md:w-80 focus-within:border-zinc-400 transition-colors"
        >
          <i className="fa fa-search text-zinc-400 text-xs"></i>
          <input
            type="text"
            placeholder="Search jewelry, churi, bangles..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="bg-transparent outline-none text-xs w-full placeholder:text-zinc-400"
          />
        </form>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-24 bg-zinc-50 border border-zinc-200 max-w-xl mx-auto rounded-2xl px-6">
          <p className="text-zinc-500 text-xs uppercase tracking-[0.2em] mb-4">
            No jewelry found matching your search.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-black text-white text-[10px] tracking-[0.25em] uppercase px-6 py-3 hover:bg-zinc-800 transition-colors"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((product) => {
            const imageUrl = resolveImageUrl(product.imageURL);

            return (
              <Link
                to={"/product/" + product._id}
                key={product._id}
                className="group flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="w-full h-80 bg-zinc-100 overflow-hidden relative mb-4">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    {product.stock <= 0 && (
                      <span className="absolute top-3 left-3 bg-white/90 text-zinc-900 text-[9px] uppercase tracking-widest px-2.5 py-1 font-semibold">
                        Sold Out
                      </span>
                    )}
                  </div>
                  <div className="text-center">
                    <h3 className="font-medium text-xs tracking-[0.2em] uppercase text-zinc-900 mb-1.5 truncate group-hover:underline">
                      {product.name}
                    </h3>
                    <p className="text-zinc-700 text-xs tracking-wider font-semibold">
                      Rs. {product.price}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Shop;