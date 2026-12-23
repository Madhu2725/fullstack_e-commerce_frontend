import { AlertCircle, CheckCircle2 } from "lucide-react";

export function LoadingState({ label = "Loading..." }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}

export function ErrorMessage({ children }) {
  if (!children) return null;
  return <div className="notice notice-error"><AlertCircle size={17} />{children}</div>;
}

export function SuccessMessage({ children }) {
  if (!children) return null;
  return <div className="notice notice-success"><CheckCircle2 size={17} />{children}</div>;
}

export function EmptyState({ title, text, action }) {
  return <div className="empty-state"><div className="empty-mark">l.</div><h2>{title}</h2><p>{text}</p>{action}</div>;
}
