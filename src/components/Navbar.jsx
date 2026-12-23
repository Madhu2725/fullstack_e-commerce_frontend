import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api, { getErrorMessage } from "../services/api";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.get("/products")
      .then(({ data }) => {
        if (active) setCategories(data.categories.slice(0, 3));
      })
      .catch((error) => console.error("Could not load navigation categories:", getErrorMessage(error)));
    return () => { active = false; };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/shop${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
    setSearchOpen(false);
    setMenuOpen(false);
  }

  return (
    <>
      <div className="announcement"><span>Everyday products, easy to find</span><span>Prices shown in INR</span></div>
      <header className="site-header">
        <button className="icon-button mobile-menu-toggle" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link className="wordmark" to="/" aria-label="Luma home">luma<span>.</span></Link>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`}>
          <Link to="/shop" onClick={() => setMenuOpen(false)}>Shop all</Link>
          {categories.map((category) => <Link key={category} to={`/shop?category=${encodeURIComponent(category)}`} onClick={() => setMenuOpen(false)}>{category}</Link>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search size={20} /></button>
          {user ? (
            <div className="account-menu">
              <Link className="icon-button account-link" to={user.role === "admin" ? "/admin" : "/profile"} aria-label="Your account"><UserRound size={20} /></Link>
              <button className="text-button sign-out-button" onClick={signOut}>Sign out</button>
            </div>
          ) : <Link className="icon-button" to="/login" aria-label="Sign in"><UserRound size={20} /></Link>}
          <Link className="cart-link" to="/cart" aria-label={`Shopping bag, ${itemCount} items`}>
            <ShoppingBag size={20} /><span className="cart-count">{itemCount}</span>
          </Link>
        </div>
        {searchOpen && (
          <form className="header-search" onSubmit={submitSearch}>
            <Search size={18} />
            <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="What are you looking for?" aria-label="Search products" />
            <button type="submit" className="text-button">Search <ArrowUpRight size={15} /></button>
          </form>
        )}
      </header>
    </>
  );
}
