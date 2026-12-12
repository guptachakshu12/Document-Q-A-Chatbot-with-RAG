
import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, FileText, Sparkles } from "lucide-react";

function Register() {
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  function handleRegister(e) {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    alert("Registration UI is ready. Backend authentication is not connected yet.");
  }

  return (
    <div className="auth-page">

      <div className="auth-brand">
        <div className="brand-logo">
          <FileText size={25} />
        </div>

        <h2>KnowFlow AI</h2>

        <div className="brand-content">
          <Sparkles size={30} />

          <h1>Turn your documents into knowledge.</h1>

          <p>
            Start your journey with intelligent document
            search and AI-powered answers.
          </p>
        </div>

        <p className="brand-footer">
          Your knowledge, intelligently connected.
        </p>
      </div>

      <div className="auth-form-section">
        <div className="auth-form">

          <span className="welcome-label">GET STARTED</span>

          <h1>Create your account</h1>

          <p className="auth-description">
            Join KnowFlow AI and start exploring.
          </p>

          <form onSubmit={handleRegister}>

            <label>Full name</label>

            <input
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email address</label>

            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <label>Confirm password</label>

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />

            <button type="submit" className="auth-submit">
              Create Account
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </p>

        </div>
      </div>

    </div>
  );
}

export default Register;
