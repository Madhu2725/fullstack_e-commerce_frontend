import { ArrowDownWideNarrow, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { ErrorMessage, LoadingState } from "../components/Ui";
import api, { getErrorMessage } from "../services/api";

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "All";
  const [sort, setSort] = useState("featured");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api.get("/products", { params: { search, category: selectedCategory, sort } })
      .then(({ data }) => {
        setProducts(data.products);
        setCategories(data.categories);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [search, selectedCategory, sort]);

  function chooseCategory(category) {
    const next = new URLSearchParams(searchParams);
    if (category === "All") next.delete("category");
    else next.set("category", category);
    setSearchParams(next);
  }

  return (
    <div className="shop-page">
      <div className="shop-banner">
        <div className="shop-banner-copy"><span className="eyebrow">Browse the store</span><h1>Shop all<br /><em>products.</em></h1><p>Search the catalog, browse categories, and sort by price or rating.</p></div>
        <img src={products[0]?.image || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1500&q=85"} alt={products[0]?.name || "Products from the Luma catalog"} />
        <span className="banner-caption">LUMA / PRODUCT CATALOG</span>
      </div>
      <section className="section shop-content">
        <div className="shop-title-row"><div><span className="eyebrow">The Luma store</span><h2>{search ? `Results for “${search}”` : selectedCategory === "All" ? "All products" : selectedCategory}</h2><span className="results-count">{products.length} {products.length === 1 ? "product" : "products"}</span></div><label className="sort-control"><ArrowDownWideNarrow size={16} /><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="rating">Top rated</option></select></label></div>
        <div className="shop-layout">
          <aside className="category-sidebar"><span className="filter-heading"><SlidersHorizontal size={15} /> Categories</span><button className={selectedCategory === "All" ? "active" : ""} onClick={() => chooseCategory("All")}>All products</button>{categories.map((category) => <button key={category} className={selectedCategory === category ? "active" : ""} onClick={() => chooseCategory(category)}>{category}</button>)}</aside>
          <div className="shop-results">
            {error && <ErrorMessage>{error}</ErrorMessage>}
            {loading ? <LoadingState label="Loading products..." /> : products.length ? <div className="product-grid">{products.map((product, index) => <ProductCard key={product._id} product={product} index={index} />)}</div> : <div className="empty-inline">No products match your search. Try another category or search term.</div>}
          </div>
        </div>
      </section>
    </div>
  );
}
