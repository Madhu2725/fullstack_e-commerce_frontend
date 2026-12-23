import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return <section className="not-found-page"><span className="error-number">404</span><span className="eyebrow">Page not found</span><h1>This page<br /><em>doesn’t exist.</em></h1><p>The link may be incorrect, or the page may have moved.</p><div><Link className="button button-dark" to="/"><ArrowLeft size={16} /> Go home</Link><Link className="underlined-link" to="/shop">Browse products <ArrowRight size={16} /></Link></div></section>;
}
