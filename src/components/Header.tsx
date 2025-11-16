"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import styles from "./header.module.css";

interface User {
  id: string;
  username: string;
  email: string;
  profilePicture?: string;
  createdAt: string;
  updatedAt: string;
}

interface HeaderProps {
  title: string;
  user: User | null;
  breadcrumb?: {
    label: string;
    href?: string;
  }[];
  showNotifications?: boolean;
  notificationCount?: number;
  onMenuClick?: () => void;
}

export default function Header({
  title,
  user,
  breadcrumb,
  showNotifications = true,
  notificationCount = 2,
  onMenuClick,
}: HeaderProps) {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  const handleProfileClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleSettingsClick = () => {
    setIsDropdownOpen(false);
    router.push("/profile");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className={styles.header}>
      {onMenuClick && (
        <button
          className={styles.mobileMenuButton}
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      )}
      <div className={styles.headerLeft}>
        {breadcrumb && breadcrumb.length > 0 && (
          <div className={styles.breadcrumb}>
            {breadcrumb.map((item, index) => (
              <div key={index} className={styles.breadcrumbItem}>
                {item.href ? (
                  <button
                    onClick={() => router.push(item.href!)}
                    className={styles.breadcrumbLink}
                  >
                    {item.label}
                  </button>
                ) : (
                  <span className={styles.breadcrumbCurrent}>{item.label}</span>
                )}
                {index < breadcrumb.length - 1 && (
                  <span className={styles.breadcrumbSeparator}>›</span>
                )}
              </div>
            ))}
          </div>
        )}
        <h2 className={styles.pageTitle}>{title}</h2>
      </div>

      <div className={styles.headerRight}>
        <div
          className={styles.userProfile}
          onClick={handleProfileClick}
          ref={dropdownRef}
        >
          <div className={styles.profilePicture}>
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.username || "User"}
                className={styles.profileImage}
              />
            ) : (
              <span className={styles.profileInitial}>
                {user?.username?.charAt(0)?.toUpperCase() || "U"}
              </span>
            )}
          </div>
          <div className={styles.profileInfo}>
            <span className={styles.profileName}>
              {user?.username || "User"}
            </span>
            <span className={styles.profileId}>
              #{user?.id?.slice(-5) || "00000"}
            </span>
          </div>
          <span
            className={`${styles.dropdownIcon} ${
              isDropdownOpen ? styles.dropdownOpen : ""
            }`}
          >
            ▼
          </span>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className={styles.dropdownMenu}>
              <div
                className={styles.dropdownItem}
                onClick={handleSettingsClick}
              >
                <span className={styles.dropdownIcon}>⚙️</span>
                <span>Settings</span>
              </div>
              <div className={styles.dropdownItem} onClick={handleLogout}>
                <span className={styles.dropdownIcon}>🚪</span>
                <span>Logout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
