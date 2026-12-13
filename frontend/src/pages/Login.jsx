
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, FileText, Sparkles } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Invalid email or password."
        );
      }

      // Store JWT token
      localStorage.setItem(
        "access_token",
        data.access_token
      );

      // Store logged-in user details
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Redirect to dashboard
      navigate("/dashboard");

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-brand">
        <div className="brand-logo">
          <FileText size={25} />
        </div>

        <h2>KnowFlow AI</h2>

        <div className="brand-content">
          <div className="sparkle-icon">
            <Sparkles size={30} />
          </div>

          <h1>Your documents.<br />One intelligent assistant.</h1>

          <p>
            Upload your documents, ask questions, and discover
            insights with AI-powered document intelligence.
          </p>
        </div>

        <p className="brand-footer">
          Intelligent answers. Grounded in your documents.
        </p>
      </div>

      <div className="auth-form-section">
        <div className="auth-form">

          <span className="welcome-label">WELCOME BACK</span>

          <h1>Sign in to your account</h1>

          <p className="auth-description">
            Continue exploring your documents with AI.
          </p>

          <form onSubmit={handleLogin}>

            <label>Email address</label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="eye-button"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            {error && (
              <p style={{
                color: "#dc2626",
                fontSize: "14px",
                marginTop: "10px"
              }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Login;
