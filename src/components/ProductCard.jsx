import { ArrowUpRight, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getErrorMessage } from "../services/api";
import { formatCurrency } from "../services/currency";

export default function ProductCard({ product, index = 0 }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function addToBag() {
    if (!user) {
      setMessage("Sign in to add items to your bag.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await addItem(product._id);
      setMessage("Added to bag");
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="product-card" style={{ "--card-delay": `${index * 55}ms` }}>
      <div className="product-image-wrap">
        <Link to={`/products/${product._id}`} aria-label={`View ${product.name}`}>
          <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.stock <= 5 && product.stock > 0 && <span className="product-badge">Low stock</span>}
        {product.stock === 0 && <span className="product-badge sold-out-badge">Sold out</span>}
        <button className="quick-add" onClick={addToBag} disabled={busy || product.stock === 0} aria-label={`Add ${product.name} to bag`}>
          {busy ? <span className="mini-spinner" /> : <ShoppingBag size={17} />}
        </button>
      </div>
      <div className="product-info">
        <div><span className="product-category">{product.category}</span><Link to={`/products/${product._id}`}><h3>{product.name}</h3></Link></div>
        <span className="product-price">{formatCurrency(product.price)}</span>
      </div>
      <div className="product-meta"><span>{Number(product.rating) > 0 ? <><Star size={13} fill="currentColor" /> {Number(product.rating).toFixed(1)}</> : "No ratings yet"}</span><span>{product.stock > 0 ? `${product.stock} available` : "Unavailable"}</span></div>
      {message && <div className={`product-feedback ${message === "Added to bag" ? "success" : ""}`}>{message} {message.includes("Sign in") && <Link to="/login">Sign in <ArrowUpRight size={12} /></Link>}</div>}
    </article>
  );
}
