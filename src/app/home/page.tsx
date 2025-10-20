"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import styles from "./home.module.css";

interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/');
      return;
    }

    setIsLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.page}>
      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <Header 
          title="Dashboard" 
          user={user}
          breadcrumb={[
            { label: "Home" }
          ]}
        />

        {/* Content Area */}
        <main className={styles.content}>
          <div className={styles.contentGrid}>
            {/* Left Column - Main Content */}
            <div className={styles.leftColumn}>
              {/* Overview Cards */}
              <section className={styles.overviewSection}>
                <h2 className={styles.sectionTitle}>Overview</h2>
                <div className={styles.overviewCards}>
                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.redIcon}`}>📄</div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>18</span>
                      <span className={styles.cardLabel}>Course in Progress</span>
                    </div>
                  </div>
                  
                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.greenIcon}`}>✅</div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>97</span>
                      <span className={styles.cardLabel}>Course Completed</span>
                    </div>
                  </div>
                  
                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.blueIcon}`}>🏆</div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>62</span>
                      <span className={styles.cardLabel}>Certificates Earned</span>
                    </div>
                  </div>
                  
                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.orangeIcon}`}>👥</div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>245</span>
                      <span className={styles.cardLabel}>Community Support</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Course Table */}
              <section className={styles.courseSection}>
                <h2 className={styles.sectionTitle}>Course You&apos;re Taking</h2>
                <div className={styles.courseTable}>
                  <div className={styles.tableHeader}>
                    <span>Course Title</span>
                    <span>Lessons Completed</span>
                    <span>Duration</span>
                    <span>Instructor</span>
                  </div>
                  
                  <div className={styles.tableRow}>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseIcon}>🎨</div>
                      <span className={styles.courseTitle}>UX Design Certificate</span>
                    </div>
                    <span className={styles.progress}>18/40 (48%)</span>
                    <span className={styles.duration}>24h 13m 28s</span>
                    <div className={styles.instructor}>
                      <div className={styles.instructorAvatar}>S</div>
                      <span>Sloan</span>
                    </div>
                  </div>
                  
                  <div className={styles.tableRow}>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseIcon}>📊</div>
                      <span className={styles.courseTitle}>SEO Experts from Zero</span>
                    </div>
                    <span className={styles.progress}>21/23 (97%)</span>
                    <span className={styles.duration}>10h 0m 0s</span>
                    <div className={styles.instructor}>
                      <div className={styles.instructorAvatar}>M</div>
                      <span>Mckinney</span>
                    </div>
                  </div>
                  
                  <div 
                    className={styles.tableRow}
                    onClick={() => {
                      console.log('Attempting to navigate to course page');
                      alert('Click detected! Navigating...');
                      router.push('/course');
                    }}
                  >
                    <div className={styles.courseInfo}>
                      <div className={styles.courseIcon}>📋</div>
                      <span className={styles.courseTitle}>JavaScript Fundamentals</span>
                    </div>
                    <span className={styles.progress}>151/3721 (4%)</span>
                    <span className={styles.duration}>24h 13m 28s</span>
                    <div className={styles.instructor}>
                      <div className={styles.instructorAvatar}>J</div>
                      <span>Johnson</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Recommended Courses */}
             
            
            </div>

            {/* Right Column - Sidebar */}
            <div className={styles.rightColumn}>
              {/* Upcoming Tests */}
              <section className={styles.upcomingSection}>
                <h3 className={styles.sidebarTitle}>Upcoming Tests</h3>
                <div className={styles.testList}>
                  <div className={styles.testItem}>
                    <div className={styles.testIcon}>💻</div>
                    <div className={styles.testInfo}>
                      <span className={styles.testTitle}>Basic Computer</span>
                      <span className={styles.testDate}>Class Test 5 - 15 May</span>
                    </div>
                    <span className={styles.testArrow}>→</span>
                  </div>
                  
                  <div className={styles.testItem}>
                    <div className={styles.testIcon}>🎨</div>
                    <div className={styles.testInfo}>
                      <span className={styles.testTitle}>UIUX Design</span>
                      <span className={styles.testDate}>Class Test 2 - 22 May</span>
                    </div>
                    <span className={styles.testArrow}>→</span>
                  </div>
                  
                  <div className={styles.testItem}>
                    <div className={styles.testIcon}>Aa</div>
                    <div className={styles.testInfo}>
                      <span className={styles.testTitle}>English Language</span>
                      <span className={styles.testDate}>Class Test 1 - 24 May</span>
                    </div>
                    <span className={styles.testArrow}>→</span>
                  </div>
                  
                  <div className={styles.testItem}>
                    <div className={styles.testIcon}>⏰</div>
                    <div className={styles.testInfo}>
                      <span className={styles.testTitle}>Time Management</span>
                      <span className={styles.testDate}>Class Test 3 - 29 May</span>
                    </div>
                    <span className={styles.testArrow}>→</span>
                  </div>
                </div>
                <button className={styles.seeAllButton}>See All Upcoming Tests</button>
              </section>

            
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
