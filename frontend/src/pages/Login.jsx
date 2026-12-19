import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
    HeartHandshake,
    Mail,
    LockKeyhole,
    ArrowRight,
    Utensils,
    Truck,
    HandHeart,
} from "lucide-react";

import api from "../services/apiClient.js";
import "./Auth.css";

const roleContent = {
    DONOR: {
        title: "Welcome back, Food Hero!",
        description: "Your surplus food can make someone's day.",
        icon: Utensils,
    },
    RECIPIENT_ORGANIZATION: {
        title: "Welcome back!",
        description: "Let's connect your community with good food.",
        icon: HandHeart,
    },
    VOLUNTEER_DRIVER: {
        title: "Ready to make a difference?",
        description: "Your next delivery could change someone's day.",
        icon: Truck,
    },
};

function Login() {
    const { login } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const selectedRole = searchParams.get("role") || "";
    const content = roleContent[selectedRole] || {
        title: "Welcome back!",
        description: "Sign in and continue making a difference.",
        icon: HeartHandshake,
    };

    const WelcomeIcon = content.icon;

    const [form, setForm] = useState({
        email: "",
        password: "",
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

        try {
            const response = await api.post("/api/auth/login", {
                email: form.email.trim(),
                password: form.password,
            });

            const { token, userId, name, email, role } = response.data;

            if (!token || !role) {
                setError("Invalid login response from server.");
                return;
            }

            // Create the user object expected by AuthContext
            const user = {
                userId,
                name,
                email,
                role,
            };

            login(token, user);

            setSuccess("Login successful! Redirecting...");

            const dashboardRoutes = {
                DONOR: "/donor/dashboard",
                RECIPIENT_ORGANIZATION: "/recipient/dashboard",
                VOLUNTEER_DRIVER: "/volunteer/dashboard",
            };

            setTimeout(() => {
                navigate(dashboardRoutes[user.role] || "/");
            }, 1000);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your email and password."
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
                        <span className="eyebrow">EVERY MEAL MATTERS</span>

                        <h1>Together, we can make hunger history.</h1>

                        <p>
                            Every connection creates an opportunity to share food,
                            spread kindness and build a stronger community.
                        </p>
                    </div>

                    <p className="visual-footer">
                        Good food deserves a good destination.
                    </p>
                </div>
            </section>

            <section className="auth-form-section">
                <div className="auth-form-container">
                    <div className="mobile-brand">
                        <HeartHandshake size={27} />
                        FoodBridge
                    </div>

                    <span className="eyebrow">YOUR JOURNEY CONTINUES HERE</span>

                    <div className="login-welcome-icon">
                        <WelcomeIcon size={27} />
                    </div>

                    <h2>{content.title}</h2>

                    <p className="auth-subtitle">
                        {content.description}
                    </p>

                    <form onSubmit={handleSubmit}>
                        <label className="field-label" htmlFor="email">
                            Email address
                        </label>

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

                        <label className="field-label" htmlFor="password">
                            Password
                        </label>

                        <div className="input-wrap">
                            <LockKeyhole size={18} />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Enter your password"
                                value={form.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {error && <p className="auth-error">{error}</p>}
                        {success && <p className="auth-success">{success}</p>}

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in to FoodBridge"}
                            {!loading && <ArrowRight size={19} />}
                        </button>
                    </form>

                    <p className="auth-switch">
                        New to FoodBridge? <Link to="/register">Create an account</Link>
                    </p>

                    <Link to="/" className="back-home">
                        ← Back to homepage
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default Login;
