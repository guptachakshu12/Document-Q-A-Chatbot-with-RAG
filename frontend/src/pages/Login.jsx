
import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, FileText, Sparkles } from "lucide-react";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleLogin(e) {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    alert("Login UI is ready. Authentication will be connected later.");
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

            <button type="submit" className="auth-submit">
              Sign In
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
