
import { useState } from "react";
import {
  Library,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

import "./Login.css";

// Backend API URL
const API_URL =
  "https://booksphere-backend-gz16.onrender.com/api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed"
        );
      }

      // Store authentication details
      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      // Remember email if selected
      if (rememberMe) {
        localStorage.setItem(
          "rememberedEmail",
          email.trim()
        );
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      // Notify parent component
      onLogin(data.user);

    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.message || "Unable to connect to server"
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-container">

        {/* LEFT IMAGE SECTION */}

        <div className="login-image-section">
          <img
            src="/library-tree.png"
            alt="Tree of Knowledge Library"
            className="library-tree-image"
          />
        </div>

        {/* RIGHT LOGIN SECTION */}

        <div className="login-form-section">

          <div className="login-content">

            <div className="login-brand">
              <div className="brand-icon">
                <Library size={20} />
              </div>

              <span>BookSphere</span>
            </div>

            <h2>Login to your Account</h2>

            <p className="login-subtitle">
              Welcome back! Select method to log in:
            </p>

            {/* SOCIAL LOGIN DESIGN */}

            <div className="social-login">

              <button
                type="button"
                className="social-btn"
              >
                <span className="facebook-icon">f</span>
                Facebook
              </button>

              <button
                type="button"
                className="social-btn"
              >
                <span className="google-icon">G</span>
                Google
              </button>

            </div>

            <div className="divider">
              <span>or continue with email</span>
            </div>

            {/* LOGIN FORM */}

            <form onSubmit={handleLogin}>

              <label>Email or Username</label>

              <div className="input-wrapper">

                <Mail size={18} />

                <input
                  type="email"
                  placeholder="Enter your email or username"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />

              </div>

              <label>Password</label>

              <div className="input-wrapper">

                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

              {/* REMEMBER ME */}

              <div className="login-options">

                <label className="remember-label">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) =>
                      setRememberMe(e.target.checked)
                    }
                  />

                  Remember Me

                </label>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={() =>
                    setError(
                      "Please contact your administrator to reset your password."
                    )
                  }
                >
                  Forgot Password?
                </button>

              </div>

              {/* ERROR MESSAGE */}

              {error && (
                <p className="login-error">
                  {error}
                </p>
              )}

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading
                  ? "Logging in..."
                  : "Login"}
              </button>

            </form>

            <p className="signup-text">
              New on our platform?
              <span> Create an account</span>
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;
