import { ArrowRight, LogOut, Package, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  return <section className="section profile-page"><span className="eyebrow">Account</span><h1>Profile <em>details.</em></h1><div className="profile-layout"><aside className="profile-nav"><div className="profile-avatar">{user?.name?.slice(0, 1).toUpperCase()}</div><strong>{user?.name}</strong><span>{user?.email}</span><Link className="profile-nav-link active" to="/profile"><UserRound size={17} /> Account details</Link><Link className="profile-nav-link" to="/orders"><Package size={17} /> Order history <ArrowRight size={14} /></Link><button className="profile-nav-link" onClick={signOut}><LogOut size={17} /> Sign out</button></aside><div className="profile-details"><div className="profile-detail-heading"><div><span className="eyebrow">Profile</span><h2>Account information</h2></div><span className="profile-badge">CUSTOMER</span></div><div className="profile-field"><span>Full name</span><strong>{user?.name}</strong></div><div className="profile-field"><span>Email address</span><strong>{user?.email}</strong></div><div className="profile-note"><span>l.</span><p>Your account details are used to manage your profile and orders.</p></div></div></div></section>;
}
