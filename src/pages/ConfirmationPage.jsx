import { ArrowRight, Check, PackageCheck } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { LoadingState } from "../components/Ui";
import api from "../services/api";
import { formatCurrency } from "../services/currency";

export default function ConfirmationPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);
  const [loading, setLoading] = useState(!state?.order);

  useEffect(() => {
    if (order) return;
    api.get("/orders/my-orders")
      .then(({ data }) => setOrder(data.orders.find((entry) => entry._id === id) || null))
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) return <LoadingState label="Finding your order..." />;
  if (!order) return <div className="page-container"><div className="empty-inline">We couldn’t find this order. Check your order history for details.</div><Link className="button button-dark" to="/orders">View my orders <ArrowRight size={16} /></Link></div>;

  return <section className="confirmation-page"><div className="confirmation-card"><div className="confirmation-icon"><Check size={26} /></div><span className="eyebrow">Order confirmed</span><h1>Thank you for<br /><em>your order.</em></h1><p>Your order is saved. You can check its status from your account.</p><div className="confirmation-order"><div><span>ORDER NUMBER</span><strong>{order.orderNumber}</strong></div><div><span>ORDER TOTAL</span><strong>{formatCurrency(order.totalAmount)}</strong></div></div><div className="confirmation-note"><PackageCheck size={18} /><span>Order updates will appear in your order history.</span></div><Link className="button button-dark" to="/orders">View order history <ArrowRight size={16} /></Link><Link className="confirmation-continue" to="/shop">Continue shopping</Link></div></section>;
}
