import { useState } from "react";
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  KeyRound,
} from "lucide-react";

import {
  signupUser,
  loginUser,
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../services/authService";

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("Login");
  const [step, setStep] = useState("email");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "Signup") {
        const data = await signupUser({
          name,
          email,
          password,
        });

        setMessage(data.message + ". Please login.");
        setMode("Login");
        setPassword("");
      } else {
        const data = await loginUser({
          email,
          password,
        });

        localStorage.setItem("devflowToken", data.token);
        localStorage.setItem("devflowUser", JSON.stringify(data.user));

        onLogin();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOTP(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const data = await forgotPassword(email);
      setMessage(data.message);

      setStep("otp");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOTP(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const data = await verifyOTP(email, otp);

      setMessage(data.message);
      setStep("password");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const data = await resetPassword(email, password);

      setMessage(data.message);
      setMode("Login");
      setStep("email");
      setPassword("");
      setConfirmPassword("");
      setOtp("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function openForgotPassword() {
    setMode("Forgot");
    setStep("email");
    setMessage("");
    setOtp("");
    setPassword("");
    setConfirmPassword("");
  }

  function backToLogin() {
    setMode("Login");
    setStep("email");
    setMessage("");
    setOtp("");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">✦ DevFlow</h1>

        {mode === "Login" || mode === "Signup" ? (
          <>
            <h2>
              {mode === "Login" ? "Welcome Back!" : "Create Account"}
            </h2>

            <p className="auth-subtitle">
              {mode === "Login"
                ? "Login to manage your projects and tasks."
                : "Sign up to get started with DevFlow."}
            </p>

            <div className="auth-tabs">
              <button
                type="button"
                className={mode === "Login" ? "selected" : ""}
                onClick={() => {
                  setMode("Login");
                  setMessage("");
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={mode === "Signup" ? "selected" : ""}
                onClick={() => {
                  setMode("Signup");
                  setMessage("");
                }}
              >
                Signup
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === "Signup" && (
                <>
                  <label>Full Name</label>
                  <div className="auth-input">
                    <User size={18} />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </>
              )}

              <label>Email Address</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <label>Password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {mode === "Login" && (
                <p style={{ textAlign: "right", margin: "8px 0 15px" }}>
                  <button
                    type="button"
                    onClick={openForgotPassword}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#6366f1",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    Forgot Password?
                  </button>
                </p>
              )}

              {message && (
                <p role="alert" style={{ color: "#d97706", fontSize: "14px" }}>
                  {message}
                </p>
              )}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : mode === "Login"
                  ? "Login to Dashboard"
                  : "Create Account"}
              </button>
            </form>

            <p className="auth-switch">
              {mode === "Login"
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "Login" ? "Signup" : "Login");
                  setMessage("");
                }}
              >
                {mode === "Login" ? " Sign up" : " Login"}
              </button>
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={backToLogin}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#6366f1",
                marginBottom: "18px",
              }}
            >
              <ArrowLeft size={18} />
              Back to Login
            </button>

            <h2>
              {step === "email"
                ? "Forgot Password?"
                : step === "otp"
                ? "Verify OTP"
                : "Create New Password"}
            </h2>

            <p className="auth-subtitle">
              {step === "email"
                ? "Enter your registered email to receive an OTP."
                : step === "otp"
                ? "Enter the 6-digit OTP sent to your email."
                : "Create a new password for your account."}
            </p>

            {step === "email" && (
              <form onSubmit={handleSendOTP}>
                <label>Email Address</label>
                <div className="auth-input">
                  <Mail size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    required
                  />
                </div>

                <button
                  className="auth-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </form>
            )}

            {step === "otp" && (
              <form onSubmit={handleVerifyOTP}>
                <label>Enter OTP</label>
                <div className="auth-input">
                  <KeyRound size={18} />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="Enter 6-digit OTP"
                    required
                  />
                </div>

                <button
                  className="auth-submit"
                  type="submit"
                  disabled={loading || otp.length !== 6}
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setMessage("");
                  }}
                  style={{
                    marginTop: "12px",
                    background: "none",
                    border: "none",
                    color: "#6366f1",
                    cursor: "pointer",
                  }}
                >
                  Change Email
                </button>
              </form>
            )}

            {step === "password" && (
              <form onSubmit={handleResetPassword}>
                <label>New Password</label>
                <div className="auth-input">
                  <Lock size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <label>Confirm New Password</label>
                <div className="auth-input">
                  <Lock size={18} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <button
                  className="auth-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </form>
            )}

            {message && (
              <p role="alert" style={{ color: "#d97706", fontSize: "14px" }}>
                {message}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}