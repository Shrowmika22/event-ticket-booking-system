import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!email || !password) return setError("Email and password are required.");
    try {
      await login(email, password);
      navigate("/events");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to sign in.");
    }
  };

  return (
    <div className="auth-grid">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in to Evently</h1>
        {error && <div className="alert error">{error}</div>}
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="button" type="submit">Sign in</button>
        <p>New here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.name.length < 2) return setError("Name must be at least 2 characters.");
    if (!form.email.includes("@")) return setError("Enter a valid email.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    try {
      await register(form);
      setSuccess("Account created. Redirecting...");
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to create account.");
    }
  };

  return (
    <div className="auth-grid">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <span className="eyebrow">Join the experience</span>
        <h1>Create your account</h1>
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}
        <label>Name<input name="name" value={form.name} onChange={update} /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={update} /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={update} /></label>
        <button className="button" type="submit">Create account</button>
        <p>Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
