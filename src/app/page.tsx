"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import Link from "next/link";

async function loginUser(email: string, password: string) {
  try {
    const response = await axios.post("https://skill-founda-backend.onrender.com/auth/login", {
      email,
      password,
    });

    console.log(response.data)
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(error.response.data.message || "Login failed.");
      } else if (error.request) {
        throw new Error("No response from server. Please try again later.", error.response);
      } else {
        throw new Error("An error occurred while setting up the request.");
      }
    }
    throw new Error("An unexpected error occurred.");
  }
}

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const response = await loginUser(email, password);
      // Store token in localStorage
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setSuccess(`Welcome back, ${response.user.username}!`);
      
      // Navigate to home page after successful login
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
            <h1 className={styles.brandTitle}>Paideia</h1>
          </div>
        </div>

        {/* Right: Authentication form */}
        <div className={styles.right}>
          <div className={styles.authContainer}>
            {/* Tabs */}
            <div className={styles.tabs}>
              <button className={`${styles.tab} ${styles.activeTab}`}>
                Sign in
              </button>
              <Link href="/signup" className={`${styles.tab} ${styles.inactiveTab}`}>
                Sign up
              </Link>
            </div>

            {/* Form */}
            <form className={styles.form} onSubmit={handleLogin}>
              <div className={styles.inputGroup}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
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
                  name="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button className={styles.signInButton} type="submit">
                Sign in
              </button>
              
              {error && <div className={styles.error}>{error}</div>}
              {success && <div className={styles.success}>{success}</div>}
            </form>

            {/* Links */}
            <div className={styles.links}>
              <Link href="/forgot-password" className={styles.forgotPassword}>
                Forgot password?
              </Link>
              <div className={styles.signUpPrompt}>
                Don&apos;t have an account? <Link href="/signup" className={styles.signUpLink}>Sign up</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
