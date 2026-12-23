import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" to="/">luma<span>.</span></Link>
          <p>Footwear, bags, tech, and useful finds for everyday life.</p>
        </div>
        <div className="footer-column"><span className="footer-label">Shop</span><Link to="/shop">All products</Link><Link to="/cart">Shopping bag</Link></div>
        <div className="footer-column"><span className="footer-label">Account</span><Link to="/profile">Profile</Link><Link to="/orders">Track an order</Link><Link to="/login">Sign in</Link></div>
        <div className="footer-note"><span className="footer-label">Straightforward shopping</span><p>Prices in INR, live stock information, and order history in one place.</p></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Luma Store</span><span>Prices shown in Indian rupees (INR).</span></div>
    </footer>
  );
}
