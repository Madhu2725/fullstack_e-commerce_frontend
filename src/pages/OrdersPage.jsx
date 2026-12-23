import { ArrowRight, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import StatusPill from "../components/StatusPill";
import { EmptyState, ErrorMessage, LoadingState } from "../components/Ui";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency } from "../services/currency";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/orders/my-orders")
      .then(({ data }) => setOrders(data.orders))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  return <section className="section orders-page"><span className="eyebrow">Account</span><h1>Order <em>history.</em></h1><p className="cart-subtitle">View your purchases and track their current status.</p>{error && <ErrorMessage>{error}</ErrorMessage>}{loading ? <LoadingState label="Loading your orders..." /> : orders.length ? <div className="orders-list">{orders.map((order) => <article className="order-card" key={order._id}><div className="order-card-top"><div><span className="footer-label">ORDER NUMBER</span><strong>{order.orderNumber}</strong><span className="order-date">{new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span></div><StatusPill status={order.status} /></div><div className="order-card-items">{order.items.map((item, index) => <div key={`${order._id}-${index}`} className="order-thumb"><img src={item.image} alt={item.name} title={`${item.name} × ${item.quantity}`} /></div>)}<div className="order-total"><span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</span><strong>{formatCurrency(order.totalAmount)}</strong></div></div><div className="order-card-bottom"><span><PackageOpen size={15} /> Status: {order.status}</span><span>Ship to {order.shippingAddress.city}, {order.shippingAddress.country}</span></div></article>)}</div> : <EmptyState title="No orders yet" text="Orders you place will appear here with their status and details." action={<Link className="button button-dark" to="/shop">Shop products <ArrowRight size={16} /></Link>} />}</section>;
}
