// src/app/page.tsx
import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.container}>
          {/* Left: Logo */}
          <div className={styles.left}>
            <div className={styles.overlay}>
              <Image
                src="/landing.png"
                alt="Paideia logo"
                fill
                style={{ objectFit: "cover" }}
                priority
              />
            </div>
          </div>

          {/* Right: Sign-in form */}
          <div className={styles.right}>
            <h1>Sign In to Paideia</h1>
            <form className={styles.form}>
              <input type="email" placeholder="Email" required />
              <input type="password" placeholder="Password" required />
              <button
                className={styles.actionButton}
                type="submit"
                disabled={true}
              >
                Log In
              </button>
            </form>

            <button className={styles.secondaryButton} type="submit">
              Forgot Password?
            </button>

              <button className={styles.outlinedButton} type="button">
            <Link href="/signup">

                Create a new account
            </Link>

              </button>
          </div>
        </div>
      </main>
    </div>
  );
}
