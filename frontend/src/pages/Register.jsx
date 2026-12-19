
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HeartHandshake,
  Utensils,
  Truck,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  ArrowRight,
} from "lucide-react";

import api from "../services/apiClient.js";
import "./Auth.css";

const roles = [
  {
    value: "DONOR",
    title: "Food Donor",
    description: "Share surplus food and make a difference.",
    icon: Utensils,
  },
  {
    value: "RECIPIENT_ORGANIZATION",
    title: "Recipient",
    description: "Connect with food donations for your community.",
    icon: HeartHandshake,
  },
  {
    value: "VOLUNTEER_DRIVER",
    title: "Volunteer",
    description: "Help transport food to those who need it.",
    icon: Truck,
  },
];

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("DONOR");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role,
      ...(form.phone.trim() && { phone: form.phone.trim() }),
    };

    try {
      await api.post("/api/auth/register", payload);

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="visual-overlay">
          <Link to="/" className="brand">
            <HeartHandshake size={30} />
            FoodBridge
          </Link>

          <div className="visual-content">
            <span className="eyebrow">GOOD FOOD. GREATER PURPOSE.</span>
            <h1>One small act.<br />A world of difference.</h1>
            <p>
              Join a community that believes no good food should go to waste
              while someone goes hungry.
            </p>
          </div>

          <p className="visual-footer">
            Connecting kindness, one meal at a time.
          </p>
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <div className="mobile-brand">
            <HeartHandshake size={27} /> FoodBridge
          </div>

          <span className="eyebrow">BECOME PART OF SOMETHING GOOD</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">
            Choose your role and start making an impact.
          </p>

          <form onSubmit={handleSubmit}>
            <label className="field-label">I want to join as a</label>

            <div className="role-grid">
              {roles.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    key={item.value}
                    className={`role-card ${role === item.value ? "selected" : ""
                      }`}
                    onClick={() => setRole(item.value)}
                  >
                    <Icon size={23} />
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </button>
                );
              })}
            </div>

            <label className="field-label" htmlFor="name">Full name</label>
            <div className="input-wrap">
              <UserRound size={18} />
              <input
                id="name"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <label className="field-label" htmlFor="email">Email address</label>
            <div className="input-wrap">
              <Mail size={18} />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label className="field-label" htmlFor="phone">
              Phone number <span className="optional">(optional)</span>
            </label>
            <div className="input-wrap">
              <Phone size={18} />
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Your contact number"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <label className="field-label" htmlFor="password">Password</label>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password with minimum of 8 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;
