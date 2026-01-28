import { useEffect, useState } from "react";
import axios from "../../utils/axiosInstance";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import ProductCard from "../../components/ProductCard";
import SearchAndFilter from "../../components/SearchAndFilter";
import HomeBanner from "./HomeBanner.jsx"

export default function Home() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    // Save favorites to localStorage whenever it changes
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const loadProducts = async () => {
    try {
      const response = await axios.get("/products");
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (error) {
      console.error("Error loading products:", error);
      toast.error(error.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (productId) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const handleSearch = (searchTerm) => {
    let baseProducts = activeTab === "favorites"
      ? products.filter(product => favorites.includes(product.productId))
      : products;

    if (!searchTerm.trim()) {
      setFilteredProducts(baseProducts);
      return;
    }

    const filtered = baseProducts.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  const handleFilter = (filters) => {
    let baseProducts = activeTab === "favorites"
      ? products.filter(product => favorites.includes(product.productId))
      : products;

    let filtered = [...baseProducts];

    if (filters.minPrice !== null) {
      filtered = filtered.filter(product => product.price >= filters.minPrice);
    }

    if (filters.maxPrice !== null) {
      filtered = filtered.filter(product => product.price <= filters.maxPrice);
    }

    setFilteredProducts(filtered);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    let baseProducts = tab === "favorites"
      ? products.filter(product => favorites.includes(product.productId))
      : products;
    setFilteredProducts(baseProducts);
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* HERO BANNER */}
      <HomeBanner />
  
      {/* MAIN CONTENT */}
      <div className="container-fluid px-4 px-lg-5 my-5">
  
        {/* PAGE TITLE */}
        <div className="text-center mb-4">
          <h2 className="fw-bold">Explore Mobiles</h2>
          <p className="text-muted">
            Discover latest smartphones, best deals, and new arrivals
          </p>
        </div>
  
        {/* TABS + SEARCH */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
  
          {/* TABS */}
          <ul className="nav nav-pills gap-2">
            <li className="nav-item">
              <button
                className={`btn ${activeTab === "all" ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => handleTabChange("all")}
              >
                All Products
              </button>
            </li>
  
            <li className="nav-item">
              <button
                className={`btn ${activeTab === "favorites" ? "btn-danger" : "btn-outline-danger"}`}
                onClick={() => handleTabChange("favorites")}
              >
                ❤️ Favorites ({favorites.length})
              </button>
            </li>
          </ul>
  
          {/* SEARCH + FILTER */}
          <SearchAndFilter onSearch={handleSearch} onFilter={handleFilter} />
        </div>
  
        {/* PRODUCT GRID */}
        <div className="row g-4">
          {filteredProducts.length === 0 ? (
            <div className="col-12 text-center py-5">
              <p className="fs-5 text-muted">
                {activeTab === "favorites"
                  ? "No favorite products yet. Tap ❤️ to save your favorites!"
                  : "No products found. Try adjusting filters."}
              </p>
            </div>
          ) : (
            filteredProducts.map(product => (
              <div
                className="col-xl-3 col-lg-4 col-md-6 col-sm-6"
                key={product.productId}
              >
                <ProductCard
                  product={product}
                  isFavorite={favorites.includes(product.productId)}
                  onToggleFavorite={toggleFavorite}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
  }
