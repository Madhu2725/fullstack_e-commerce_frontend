import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { ErrorMessage, LoadingState } from "../components/Ui";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency } from "../services/currency";

const initialAddress = { name: "", line1: "", line2: "", city: "", region: "", postalCode: "", country: "" };

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, loading } = useCart();
  const [address, setAddress] = useState({ ...initialAddress, name: user?.name || "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const subtotal = Number(cart.totalPrice || 0);
  const shipping = subtotal >= 100 ? 0 : 8;

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/orders", { shippingAddress: address });
      navigate(`/order-confirmation/${data.order._id}`, { state: { order: data.order } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  function update(event) {
    setAddress({ ...address, [event.target.name]: event.target.value });
  }

  if (loading) return <LoadingState label="Preparing your checkout..." />;
  if (!cart.items.length) return <div className="page-container checkout-empty"><h1>Your cart is empty.</h1><Link className="button button-dark" to="/shop">Shop products <ArrowRight size={16} /></Link></div>;

  return (
    <section className="section checkout-page"><div className="eyebrow">Checkout</div><h1>Complete your <em>order.</em></h1><div className="checkout-layout"><form className="checkout-form" onSubmit={placeOrder}><div className="checkout-section-heading"><span className="step-number">01</span><div><h2>Delivery address</h2><p>Enter the address for this delivery.</p></div></div><ErrorMessage>{error}</ErrorMessage><div className="form-grid"><label className="form-wide">Full name<input name="name" value={address.name} onChange={update} required autoComplete="name" /></label><label className="form-wide">Address line 1<input name="line1" value={address.line1} onChange={update} required autoComplete="address-line1" /></label><label className="form-wide">Address line 2 <span className="optional">(optional)</span><input name="line2" value={address.line2} onChange={update} autoComplete="address-line2" /></label><label>City<input name="city" value={address.city} onChange={update} required autoComplete="address-level2" /></label><label>State / region<input name="region" value={address.region} onChange={update} required autoComplete="address-level1" /></label><label>Postal code<input name="postalCode" value={address.postalCode} onChange={update} required autoComplete="postal-code" /></label><label>Country<input name="country" value={address.country} onChange={update} required autoComplete="country-name" /></label></div><div className="checkout-section-heading payment-note"><span className="step-number">02</span><div><h2>Payment</h2><p>Online payment is not set up for this project.</p></div></div><div className="payment-placeholder"><LockKeyhole size={18} /><span>Payment on delivery</span><span className="payment-tag">DEMO CHECKOUT</span></div><button className="button button-dark place-order-button" disabled={busy}>{busy ? <span className="mini-spinner" /> : <>Place your order <ArrowRight size={16} /></>}</button><Link className="back-to-shop checkout-back" to="/cart"><ArrowLeft size={14} /> Back to cart</Link></form><aside className="checkout-summary"><span className="eyebrow">Order summary</span><h2>Your order</h2><div className="checkout-items">{cart.items.map(({ product, quantity }) => product && <div className="checkout-item" key={product._id}><div className="checkout-thumb"><img src={product.image} alt="" /><span>{quantity}</span></div><span>{product.name}</span><strong>{formatCurrency(product.price * quantity)}</strong></div>)}</div><div className="summary-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div><div className="summary-row"><span>Shipping</span><span>{shipping ? formatCurrency(shipping) : "Free"}</span></div><div className="summary-total"><span>Total</span><strong>{formatCurrency(subtotal + shipping)}</strong></div></aside></div></section>
  );
}
