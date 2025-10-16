"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./signup.module.css";

export default function SignUp() {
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

  function handleSubmit(e: React.FormEvent) {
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

    // Example success flow — replace with real signup call.
    setSuccess("Account created! (this is a demo success message)");
    setName("");
    setEmail("");
    setPassword("");
    setConfirm("");
    setAccepted(false);
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.container}>
          {/* Left image (flush to viewport) */}
          <div className={styles.left}>
            <div className={styles.overlay}>
              <Image
                src="/landing.png"
                alt="Paideia"
                fill
                style={{ objectFit: "cover" }}
                priority
              />
            </div>
          </div>

          {/* Right: Sign-up form */}
          <div className={styles.right}>
            <h1>Create your Paideia account</h1>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password (min 8 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Confirm password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />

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

              <button
                className={styles.actionButton}
                type="submit"
                disabled={!isFormValid()}
              >
                Create account
              </button>
            </form>

            {error && <div className={styles.error}>{error}</div>}
            {success && <div className={styles.success}>{success}</div>}

            <div className={styles.actionsRow}>
              <button
                className={styles.secondaryButton}
                onClick={() => (window.location.href = "/")}
              >
                Back to Log In
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
