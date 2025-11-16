"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import styles from "./signup.module.css";
import Link from "next/link";

async function registerUser(username: string, email: string, password: string) {
  try {
    const response = await axios.post("https://skill-founda-backend.onrender.com/auth/register", {
      username,
      email,
      password,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(error.response.data.message || "Registration failed.");
      } else if (error.request) {
        throw new Error("No response from server. Please try again later.");
      } else {
        throw new Error("An error occurred while setting up the request.");
      }
    }
    throw new Error("An unexpected error occurred.");
  }
}

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isEmailValid = (e: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

  const isFormValid = () =>
    name.trim().length > 1 &&
    isEmailValid(email) &&
    password.length >= 8 &&
    password === confirm &&
    accepted;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isEmailValid(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!accepted) {
      setError("You must accept the terms and privacy policy.");
      return;
    }

    try {
      const response = await registerUser(name, email, password);
      // Store token in localStorage
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setSuccess(`Account created successfully! Welcome, ${response.user.username}`);
      
      // Navigate to home page after successful registration
      setTimeout(() => {
        router.push('/home');
      }, 1500);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Left: Branding */}
        <div className={styles.left}>
          <div className={styles.branding}>
            <h1 className={styles.brandTitle}>Skilldeia</h1>
          </div>
        </div>

        {/* Right: Authentication form */}
        <div className={styles.right}>
          <div className={styles.authContainer}>
            {/* Tabs */}
            <div className={styles.tabs}>
              <Link href="/" className={`${styles.tab} ${styles.inactiveTab}`}>
                Sign in
              </Link>
              <button className={`${styles.tab} ${styles.activeTab}`}>
                Sign up
              </button>
            </div>

            {/* Form */}
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.inputGroup}>
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password (min 8 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirm">Confirm Password</label>
                <input
                  id="confirm"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>

              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                  />
                  <span>
                    I agree to the <a href="#">Terms</a> and{" "}
                    <a href="#">Privacy Policy</a>
                  </span>
                </label>
              </div>

              <button
                className={styles.signUpButton}
                type="submit"
                disabled={!isFormValid()}
              >
                Sign up
              </button>
              
              {error && <div className={styles.error}>{error}</div>}
              {success && <div className={styles.success}>{success}</div>}
            </form>

            {/* Links */}
            <div className={styles.links}>
              <div className={styles.signInPrompt}>
                Already have an account? <Link href="/" className={styles.signInLink}>Sign in</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
