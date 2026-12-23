
import { useState, useEffect } from "react";
import {
  Repeat2,
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff
} from "lucide-react";

import "./Auth.css";

const API = "http://localhost:5001/api";
function Auth({ onSuccess, onBack, initialRegister = false }) {
  const [isRegister, setIsRegister] = useState(initialRegister);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsRegister(initialRegister);
    setError("");
  }, [initialRegister]);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API}/${isRegister ? "register" : "login"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify(
            isRegister
              ? { name, email, password }
              : { email, password }
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      onSuccess(data.user);

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server. Please check that Flask is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">

      <button
        type="button"
        className="auth-back"
        onClick={onBack}
      >
        <ArrowLeft size={18} />
        Back to home
      </button>

      <div className="auth-card">

        <button
          type="button"
          className="auth-logo"
          onClick={onBack}
        >
          <span>
            <Repeat2 size={24} />
          </span>
          BorrowBuddy
        </button>

        <div className="auth-heading">

          <div className="auth-symbol">
            <User size={27} />
          </div>

          <h1>
            {isRegister
              ? "Create your account"
              : "Welcome back!"}
          </h1>

          <p>
            {isRegister
              ? "Join your campus community and start sharing."
              : "Log in to continue your BorrowBuddy journey."}
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <label className="auth-field">
              Full name

              <div className="auth-input-wrap">
                <User size={18} />

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </label>
          )}

          <label className="auth-field">
            Email address

            <div className="auth-input-wrap">
              <Mail size={18} />

              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </label>

          <label className="auth-field">
            Password

            <div className="auth-input-wrap">
              <Lock size={18} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Log in"}
          </button>

        </form>

        <div className="auth-switch">

          {isRegister
            ? "Already have an account?"
            : "New to BorrowBuddy?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister
              ? "Log in"
              : "Create an account"}
          </button>

        </div>

        <p className="auth-footer">
          By continuing, you agree to use BorrowBuddy responsibly
          and respect your campus community.
        </p>

      </div>
    </div>
  );
}

export default Auth;
