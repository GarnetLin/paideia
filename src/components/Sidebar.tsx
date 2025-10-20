"use client";

import { useRouter } from "next/navigation";
import styles from "./sidebar.module.css";

interface SidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function Sidebar({ activeTab = "overview", onTabChange }: SidebarProps) {
  const router = useRouter();

  const handleTabClick = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    }
    
    // Handle navigation for specific tabs
    switch (tab) {
      case "overview":
        router.push('/home');
        break;
      case "profile":
        router.push('/profile');
        break;
      case "course":
        router.push('/course');
        break;
      default:
        // For other tabs, just update the active state
        break;
    }
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarContent}>
        {/* Branding */}
        <div className={styles.branding}>
          <div className={styles.brandIcon}>📚</div>
          <h1 className={styles.brandName}>Paideia</h1>
        </div>

        {/* Navigation */}
        <nav className={styles.navigation}>
          <button 
            className={`${styles.navItem} ${activeTab === 'overview' ? styles.activeNavItem : ''}`}
            onClick={() => handleTabClick('overview')}
          >
            <span className={styles.navIcon}>📊</span>
            Overview
          </button>
          
          <button 
            className={`${styles.navItem} ${activeTab === 'courses' ? styles.activeNavItem : ''}`}
            onClick={() => handleTabClick('courses')}
          >
            <span className={styles.navIcon}>📚</span>
            Courses
          </button>
          
          <button 
            className={`${styles.navItem} ${activeTab === 'instructors' ? styles.activeNavItem : ''}`}
            onClick={() => handleTabClick('instructors')}
          >
            <span className={styles.navIcon}>👥</span>
            Instructors
          </button>
          
          <button 
            className={`${styles.navItem} ${activeTab === 'reports' ? styles.activeNavItem : ''}`}
            onClick={() => handleTabClick('reports')}
          >
            <span className={styles.navIcon}>📈</span>
            Reports
          </button>
          
          <button 
            className={`${styles.navItem} ${activeTab === 'profile' ? styles.activeNavItem : ''}`}
            onClick={() => handleTabClick('profile')}
          >
            <span className={styles.navIcon}>👤</span>
            Profile
          </button>
        </nav>

        {/* Premium Section */}
        <div className={styles.premiumSection}>
          <div className={styles.premiumCard}>
            <h3 className={styles.premiumTitle}>Go premium</h3>
            <p className={styles.premiumDescription}>
              Explore 500+ courses with lifetime membership
            </p>
            <button className={styles.premiumButton}>Get Access</button>
            <div className={styles.premiumIllustration}>
              <div className={styles.premiumIcon}>🎓</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
