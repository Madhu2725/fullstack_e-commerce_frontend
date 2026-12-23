import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { EmptyState, ErrorMessage, LoadingState } from "../components/Ui";
import { getErrorMessage } from "../services/api";
import { formatCurrency } from "../services/currency";

export default function CartPage() {
  const { user } = useAuth();
  const { cart, loading, setQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const subtotal = Number(cart.totalPrice || 0);
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 8;

  async function update(action, productId, quantity) {
    setError("");
    setUpdating(productId);
    try {
      if (action === "remove") await removeItem(productId);
      else await setQuantity(productId, quantity);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setUpdating("");
    }
  }

  if (!user) return <div className="page-container"><EmptyState title="Your bag is waiting." text="Sign in to see your saved bag and pick up right where you left off." action={<Link className="button button-dark" to="/login">Sign in to your account <ArrowRight size={16} /></Link>} /></div>;
  if (loading) return <LoadingState label="Loading your bag..." />;

  return (
    <section className="section cart-page">
      <div className="eyebrow">Shopping cart</div><h1>Your <em>cart.</em></h1><p className="cart-subtitle">{cart.items.length} {cart.items.length === 1 ? "item" : "items"} in your cart</p>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!cart.items.length ? <EmptyState title="A good thing is missing." text="Your bag is empty for now. Browse the collection and find something you love." action={<Link className="button button-dark" to="/shop">Explore the collection <ArrowRight size={16} /></Link>} /> : (
        <div className="cart-layout"><div className="cart-items">
          {cart.items.map(({ product, quantity }) => product && <article className="cart-item" key={product._id}>
            <Link to={`/products/${product._id}`} className="cart-item-image"><img src={product.image} alt={product.name} /></Link>
            <div className="cart-item-details"><span className="product-category">{product.category}</span><Link to={`/products/${product._id}`}><h3>{product.name}</h3></Link><span className="cart-unit-price">{formatCurrency(product.price)}</span><div className="cart-item-actions"><div className="quantity-picker compact"><button aria-label={`Decrease ${product.name} quantity`} disabled={quantity <= 1 || updating === product._id} onClick={() => update("quantity", product._id, quantity - 1)}><Minus size={13} /></button><span>{quantity}</span><button aria-label={`Increase ${product.name} quantity`} disabled={quantity >= product.stock || updating === product._id} onClick={() => update("quantity", product._id, quantity + 1)}><Plus size={13} /></button></div><button className="remove-link" disabled={updating === product._id} onClick={() => update("remove", product._id)}><Trash2 size={14} /> Remove</button></div></div>
            <span className="cart-line-total">{formatCurrency(product.price * quantity)}</span>
          </article>)}
          <Link className="back-to-shop" to="/shop"><ArrowLeft size={15} /> Keep looking</Link>
        </div><aside className="order-summary"><span className="eyebrow">Order summary</span><h2>Cost breakdown</h2><div className="summary-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div><div className="summary-row"><span>Shipping</span><span>{shipping ? formatCurrency(shipping) : "Free"}</span></div><div className="shipping-note"><ShoppingBag size={15} />{subtotal >= 100 ? "Free shipping applied." : `Add ${formatCurrency(100 - subtotal)} for free shipping.`}</div><div className="summary-total"><span>Total</span><strong>{formatCurrency(subtotal + shipping)}</strong></div><button className="button button-dark checkout-button" onClick={() => navigate("/checkout")}>Continue to checkout <ArrowRight size={16} /></button><p className="secure-note">Shipping and total shown before order placement.</p></aside></div>
      )}
    </section>
  );
}
