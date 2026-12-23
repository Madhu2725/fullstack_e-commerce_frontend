import { ArrowLeft, ArrowRight, Check, ClipboardList, IndianRupee, Minus, PackageCheck, Plus, Star } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { ErrorMessage, LoadingState } from "../components/Ui";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency } from "../services/currency";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [id]);

  async function addToBag() {
    if (!user) return navigate("/login");
    setError("");
    setBusy(true);
    try {
      await addItem(product._id, quantity);
      setAdded(true);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingState label="Finding this piece..." />;
  if (error && !product) return <div className="page-container"><ErrorMessage>{error}</ErrorMessage><Link className="underlined-link" to="/shop"><ArrowLeft size={16} /> Back to the collection</Link></div>;
  if (!product) return null;

  return (
    <div className="product-detail-page">
      <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></div>
      <div className="product-detail">
        <div className="detail-image-wrap"><img src={product.image} alt={product.name} /><span className="detail-image-note">PRODUCT IMAGE</span></div>
        <div className="detail-copy">
          <span className="eyebrow">{product.category} / LUMA STORE</span>
          <h1>{product.name}</h1>
          <div className="detail-rating">{Number(product.rating) > 0 ? <span><Star size={15} fill="currentColor" /> {Number(product.rating).toFixed(1)}</span> : <span>No ratings yet</span>}</div>
          <div className="detail-price">{formatCurrency(product.price)}</div>
          <p className="detail-description">{product.description}</p>
          <div className={`stock-note ${product.stock === 0 ? "out-of-stock" : ""}`}><span className="stock-dot" />{product.stock ? `${product.stock} available` : "Currently out of stock"}</div>
          <div className="detail-actions"><div className="quantity-picker"><button disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} aria-label="Decrease quantity"><Minus size={15} /></button><span>{quantity}</span><button disabled={quantity >= product.stock} onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={15} /></button></div><button className="button button-dark add-to-bag" disabled={busy || product.stock === 0} onClick={addToBag}>{busy ? <span className="mini-spinner" /> : added ? <Check size={17} /> : <><span>Add to bag</span><ArrowRight size={17} /></>}</button></div>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {added && <p className="inline-success">Added to your cart. <Link to="/cart">View cart</Link></p>}
          <div className="detail-perks"><div><IndianRupee size={18} /><span>Prices shown in INR</span></div><div><PackageCheck size={18} /><span>Availability shown live</span></div><div><ClipboardList size={18} /><span>Order history in your account</span></div></div>
          <div className="detail-accordions"><details><summary>Shipping and checkout</summary><p>Shipping is ₹8 for orders under ₹100 and free on orders of ₹100 or more. Orders can be viewed in your account after checkout.</p></details></div>
        </div>
      </div>
    </div>
  );
}
