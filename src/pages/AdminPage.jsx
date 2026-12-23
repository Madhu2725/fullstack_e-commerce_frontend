import { ArrowDownUp, ArrowUpRight, Boxes, IndianRupee, PackageCheck, Pencil, Plus, ShoppingBag, Trash2, Users, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ErrorMessage, LoadingState, SuccessMessage } from "../components/Ui";
import StatusPill from "../components/StatusPill";
import api, { getErrorMessage } from "../services/api";
import { formatCurrency } from "../services/currency";

const blankProduct = { name: "", description: "", price: "", category: "", image: "", stock: "", rating: "4.8" };
const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function AdminPage() {
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(blankProduct);
  const [saving, setSaving] = useState(false);

  const loadDashboard = useCallback(async () => {
    setError("");
    try {
      const [summaryResponse, productsResponse, ordersResponse] = await Promise.all([
        api.get("/orders/admin/summary"),
        api.get("/products", { params: { sort: "featured" } }),
        api.get("/orders"),
      ]);
      setSummary(summaryResponse.data.summary);
      setProducts(productsResponse.data.products);
      setOrders(ordersResponse.data.orders);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  function startCreate() {
    setEditingId("");
    setForm(blankProduct);
    setFormOpen(true);
    setNotice("");
  }

  function startEdit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image,
      stock: String(product.stock),
      rating: String(product.rating),
    });
    setFormOpen(true);
    setNotice("");
  }

  async function saveProduct(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock), rating: Number(form.rating) };
    try {
      if (editingId) await api.put(`/products/${editingId}`, payload);
      else await api.post("/products", payload);
      setNotice(editingId ? "Product updated." : "Product added to the collection.");
      setFormOpen(false);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete “${product.name}” from the collection?`)) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/products/${product._id}`);
      setNotice(`${product.name} was deleted.`);
      await loadDashboard();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function changeStatus(orderId, status) {
    setError("");
    setNotice("");
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      setOrders((current) => current.map((order) => order._id === orderId ? data.order : order));
      setNotice(`Order updated to ${status.toLowerCase()}.`);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  if (loading) return <LoadingState label="Opening the studio..." />;

  return <section className="admin-page"><div className="admin-header"><div><span className="eyebrow">Luma / Admin</span><h1>Store<br /><em>dashboard.</em></h1></div><div className="admin-header-aside"><span className="admin-live"><span /> STORE IS LIVE</span><span>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span></div></div>
    {error && <ErrorMessage>{error}</ErrorMessage>}{notice && <SuccessMessage>{notice}</SuccessMessage>}
    {summary && <div className="admin-stats"><div className="admin-stat"><span className="stat-icon"><Boxes size={18} /></span><span className="stat-label">COLLECTION</span><strong>{summary.totalProducts}</strong><span>active products</span></div><div className="admin-stat"><span className="stat-icon"><ShoppingBag size={18} /></span><span className="stat-label">ORDERS</span><strong>{summary.totalOrders}</strong><span>all time</span></div><div className="admin-stat"><span className="stat-icon"><Users size={18} /></span><span className="stat-label">COMMUNITY</span><strong>{summary.totalCustomers}</strong><span>customers</span></div><div className="admin-stat"><span className="stat-icon"><IndianRupee size={18} /></span><span className="stat-label">GROSS SALES</span><strong>{formatCurrency(summary.totalSales)}</strong><span>excluding cancellations</span></div></div>}
    <div className="admin-section-heading"><div><span className="eyebrow">Product management</span><h2>Products <span>{products.length}</span></h2></div><button className="button button-dark" onClick={startCreate}><Plus size={16} /> Add a product</button></div>
    {formOpen && <form className="admin-product-form" onSubmit={saveProduct}><div className="form-card-heading"><div><span className="eyebrow">{editingId ? "A little refresh" : "Something new"}</span><h3>{editingId ? "Edit this piece" : "Add to the collection"}</h3></div><button type="button" className="icon-button" aria-label="Close form" onClick={() => setFormOpen(false)}><X size={19} /></button></div><div className="admin-form-grid"><label>Product name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required minLength={2} maxLength={120} /></label><label>Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Home, Apparel, Wellness..." required /></label><label>Price (INR)<input type="number" step="0.01" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label><label>Stock quantity<input type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} required /></label><label>Rating<input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })} required /></label><label className="wide-field">Image URL<input type="url" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://..." required /></label><label className="wide-field">Description<textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required maxLength={2000} /></label></div><div className="admin-form-actions"><button type="button" className="button button-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="button button-dark" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add product"}</button></div></form>}
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PIECE</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>RATING</th><th>ACTIONS</th></tr></thead><tbody>{products.map((product) => <tr key={product._id}><td><div className="admin-product-cell"><img src={product.image} alt="" /><span>{product.name}</span></div></td><td>{product.category}</td><td>{formatCurrency(product.price)}</td><td><span className={product.stock < 6 ? "low-stock" : ""}>{product.stock}</span></td><td>★ {Number(product.rating || 0).toFixed(1)}</td><td><div className="table-actions"><button className="icon-button" title="Edit product" aria-label={`Edit ${product.name}`} onClick={() => startEdit(product)}><Pencil size={16} /></button><button className="icon-button danger-icon" title="Delete product" aria-label={`Delete ${product.name}`} onClick={() => deleteProduct(product)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table>{products.length === 0 && <div className="empty-inline">There are no products yet. Add the first piece to the collection.</div>}</div>
    <div className="admin-section-heading orders-admin-heading"><div><span className="eyebrow">Order management</span><h2>Recent orders <span>{orders.length}</span></h2></div><span className="admin-header-aside"><ArrowDownUp size={15} /> Newest first</span></div>
    <div className="admin-table-wrap"><table className="admin-table orders-admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DATE</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>{orders.map((order) => <tr key={order._id}><td><strong>{order.orderNumber}</strong></td><td>{order.user?.name || "Customer"}<small>{order.user?.email}</small></td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td><td>{formatCurrency(order.totalAmount)}</td><td><div className="status-control"><StatusPill status={order.status} /><select value={order.status} onChange={(event) => changeStatus(order._id, event.target.value)} aria-label={`Update status for ${order.orderNumber}`}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ArrowUpRight size={13} /></div></td></tr>)}</tbody></table>{orders.length === 0 && <div className="empty-inline">Customer orders will appear here.</div>}</div>
    <div className="admin-footnote"><PackageCheck size={16} /> Product and order changes are saved directly to your store database.</div>
  </section>;
}
