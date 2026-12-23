import { ArrowRight, ArrowUpRight, BadgeCheck, PackageCheck, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { LoadingState, ErrorMessage } from "../components/Ui";
import api, { getErrorMessage } from "../services/api";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productCount, setProductCount] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/products")
      .then(({ data }) => {
        setProducts(data.products.slice(0, 4));
        setCategories(data.categories);
        setProductCount(data.products.length);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> Luma / Everyday shopping</div>
          <h1>Everyday<br />essentials,<br /><em>picked well.</em></h1>
          <p>Shop footwear, bags, tech and more from one straightforward catalog.</p>
          <Link className="button button-dark hero-button" to="/shop">Shop all products <ArrowRight size={17} /></Link>
          <div className="hero-footnote"><span><span className="tiny-dot" /> {productCount} products in store</span><span>Browse at your pace</span></div>
        </div>
        <div className="hero-visual">
          <img src={products[0]?.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=90"} alt={products[0]?.name || "Featured Luma product"} />
          <div className="hero-sticker"><BadgeCheck size={16} /><span>Featured<br />product</span></div>
          <div className="hero-image-caption"><span>IN THE STORE</span><span>{products[0]?.name || "NEW ARRIVAL"}</span></div>
        </div>
      </section>

      <section className="promise-strip">
        <div><BadgeCheck size={19} /><span>Prices in INR</span></div>
        <div><PackageCheck size={19} /><span>Live stock availability</span></div>
        <div><ShoppingBag size={19} /><span>Order tracking in your account</span></div>
      </section>

      {categories.length > 0 && <section className="category-quick-links">
        <span className="eyebrow">Browse by category</span>
        <div className="category-link-list">
          {categories.map((category) => <Link key={category} to={`/shop?category=${encodeURIComponent(category)}`}>{category}<ArrowUpRight size={15} /></Link>)}
          <Link className="all-category-link" to="/shop">All products<ArrowRight size={15} /></Link>
        </div>
      </section>}

      <section className="section featured-section" id="featured">
        <div className="section-heading">
          <div><span className="eyebrow">Start browsing</span><h2>Products for <em>every day.</em></h2></div>
          <Link className="underlined-link" to="/shop">View all products <ArrowUpRight size={16} /></Link>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {loading ? <LoadingState label="Loading products..." /> : (
          products.length ? <div className="product-grid">
            {products.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}
          </div> : <div className="empty-inline">No products are available right now.</div>
        )}
      </section>

      <section className="story-section">
        <div className="story-image"><img src={products[1]?.image || products[0]?.image || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85"} alt={products[1]?.name || products[0]?.name || "Products from the Luma catalog"} /></div>
        <div className="story-copy"><span className="eyebrow">A simpler way to shop</span><h2>Find what you need,<br /><em>without the noise.</em></h2><p>Browse by category, check current stock, and follow your orders from your account.</p><Link className="underlined-link" to="/shop">Browse the catalog <ArrowUpRight size={16} /></Link></div>
      </section>
    </>
  );
}
