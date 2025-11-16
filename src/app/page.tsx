"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import Link from "next/link";
import { useAuth } from "../hooks/useAuth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://skill-founda-backend.onrender.com";

async function loginUser(email: string, password: string) {
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(error.response.data.message || "Login failed.");
      } else if (error.request) {
        throw new Error("No response from server. Please try again later.");
      } else {
        throw new Error("An error occurred while setting up the request.");
      }
    }
    throw new Error("An unexpected error occurred.");
  }
}

export default function Home() {
  const router = useRouter();
  const { isLoading, isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/home");
    }
  }, [isLoading, isAuthenticated, router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      const response = await loginUser(email, password);
      // Use the login function from useAuth hook
      login(response.token, response.user);

      // Navigate to home page after successful login
      setTimeout(() => {
        router.push("/home");
      }, 100);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    }
  }

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.left}>
            <div className={styles.branding}>
              <h1 className={styles.brandTitle}>Skilldeia</h1>
            </div>
          </div>
          <div className={styles.right}>
            <div className={styles.authContainer}>
              <div style={{ textAlign: "center", padding: "2rem" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    border: "4px solid #f3f3f3",
                    borderTop: "4px solid #007bff",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    margin: "0 auto 1rem",
                  }}
                ></div>
                <p>Checking authentication...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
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
              <button className={`${styles.tab} ${styles.activeTab}`}>
                Sign in
              </button>
              <Link
                href="/signup"
                className={`${styles.tab} ${styles.inactiveTab}`}
              >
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
            </form>

            {/* Links */}
            <div className={styles.links}>
              <Link href="/forgot-password" className={styles.forgotPassword}>
                Forgot password?
              </Link>
              <div className={styles.signUpPrompt}>
                Don&apos;t have an account?{" "}
                <Link href="/signup" className={styles.signUpLink}>
                  Sign up
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
