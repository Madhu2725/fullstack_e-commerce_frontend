import { ArrowRight, ArrowUpRight, Eye, EyeOff, Leaf } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ErrorMessage } from "../components/Ui";
import { getErrorMessage } from "../services/api";

export default function AuthPage({ register = false }) {
  const { signIn, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (register) await signUp(form);
      else {
        await signIn({ email: form.email, password: form.password });
        const destination = location.state?.from?.pathname;
        if (destination) navigate(destination, { replace: true });
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  return (
    <div className="auth-page">
      <div className="auth-image"><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85" alt="A calm, sunlit living room" /><div className="auth-image-quote"><Leaf size={18} /><p>Shopping, cart, and order history in one place.</p><span>YOUR LUMA ACCOUNT</span></div></div>
      <div className="auth-form-side"><div className="auth-form-wrap"><span className="eyebrow">{register ? "Create your account" : "Customer account"}</span><h1>{register ? <>Create an<br /><em>account.</em></> : <>Sign in to<br /><em>Luma.</em></>}</h1><p className="auth-intro">{register ? "Register to place orders and track their status." : "Sign in to manage your cart and order history."}</p>
        <ErrorMessage>{error}</ErrorMessage>
        <form className="auth-form" onSubmit={submit}>
          {register && <label>Your name<input name="name" value={form.name} onChange={update} placeholder="How should we call you?" required minLength={2} autoComplete="name" /></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required autoComplete="email" /></label>
          <label>Password<div className="password-input"><input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder={register ? "At least 8 characters" : "Your password"} required minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"} /><button type="button" className="icon-button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          <button className="button button-dark auth-submit" disabled={loading}>{loading ? <span className="mini-spinner" /> : <>{register ? "Create your account" : "Sign in"} <ArrowRight size={17} /></>}</button>
        </form>
        <div className="auth-switch">{register ? "Already have an account?" : "New around here?"} <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"} <ArrowUpRight size={14} /></Link></div>
      </div></div>
    </div>
  );
}
