"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import styles from "./forgot-password.module.css";
import Link from "next/link";

async function resetPassword(email: string) {
  try {
    const response = await axios.post("https://skill-founda-backend.onrender.com/auth/reset-password", {
      email,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(error.response.data.message || "Password reset failed.");
      } else if (error.request) {
        throw new Error("No response from server. Please try again later.");
      } else {
        throw new Error("An error occurred while setting up the request.");
      }
    }
    throw new Error("An unexpected error occurred.");
  }
}

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isEmailValid = (e: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    if (!isEmailValid(email)) {
      setError("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await resetPassword(email);
      setSuccess("New password sent to your email. Please check your inbox.");
      
      // Navigate back to sign in after success
      setTimeout(() => {
        router.push('/');
      }, 3000);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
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

        {/* Right: Forgot password form */}
        <div className={styles.right}>
          <div className={styles.authContainer}>
            {/* Header */}
            <div className={styles.header}>
              <h2 className={styles.title}>Forgot Password?</h2>
              <p className={styles.subtitle}>
                Enter your email address and we&apos;ll send you a new password.
              </p>
            </div>

            {/* Form */}
            <form className={styles.form} onSubmit={handleSubmit}>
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

              <button 
                className={styles.resetButton} 
                type="submit"
                disabled={isLoading || !isEmailValid(email)}
              >
                {isLoading ? "Sending..." : "Send New Password"}
              </button>
              
              {error && <div className={styles.error}>{error}</div>}
              {success && <div className={styles.success}>{success}</div>}
            </form>

            {/* Links */}
            <div className={styles.links}>
              <Link href="/" className={styles.backToSignIn}>
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
