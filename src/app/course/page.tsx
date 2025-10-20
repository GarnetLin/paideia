"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import styles from "./course.module.css";

interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

interface CourseProgress {
  solved: number;
  total: number;
  attempting: number;
  easy: { solved: number; total: number };
  medium: { solved: number; total: number };
  hard: { solved: number; total: number };
}

export default function CourseDetails() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [courseProgress, setCourseProgress] = useState<CourseProgress>({
    solved: 151,
    total: 3721,
    attempting: 3,
    easy: { solved: 59, total: 908 },
    medium: { solved: 87, total: 1936 },
    hard: { solved: 5, total: 877 }
  });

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

  const calculateProgress = () => {
    return (courseProgress.solved / courseProgress.total) * 100;
  };

  const calculateDifficultyProgress = (solved: number, total: number) => {
    return (solved / total) * 100;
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
      {/* Sidebar */}
      <Sidebar activeTab="courses" />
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
              onClick={() => router.push('/home')}
            >
              <span className={styles.navIcon}>📊</span>
              Overview
            </button>
           
            <button 
              className={`${styles.navItem} ${activeTab === 'courses' ? styles.activeNavItem : ''}`}
              onClick={() => setActiveTab('courses')}
            >
              <span className={styles.navIcon}>📚</span>
              Courses
            </button>
         
            <button 
              className={`${styles.navItem} ${activeTab === 'instructors' ? styles.activeNavItem : ''}`}
              onClick={() => setActiveTab('instructors')}
            >
              <span className={styles.navIcon}>👥</span>
              Instructors
            </button>
            <button 
              className={`${styles.navItem} ${activeTab === 'reports' ? styles.activeNavItem : ''}`}
              onClick={() => setActiveTab('reports')}
            >
              <span className={styles.navIcon}>📈</span>
              Reports
            </button>
            <button 
              className={`${styles.navItem} ${activeTab === 'profile' ? styles.activeNavItem : ''}`}
              onClick={() => router.push('/profile')}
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

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.breadcrumb}>
              <button onClick={() => router.push('/home')} className={styles.breadcrumbLink}>
                Courses
              </button>
              <span className={styles.breadcrumbSeparator}>›</span>
              <span className={styles.breadcrumbCurrent}>JavaScript Fundamentals</span>
            </div>
            <h2 className={styles.pageTitle}>JavaScript Fundamentals</h2>
          </div>
          
          <div className={styles.headerRight}>
         
            
            <div className={styles.userProfile}>
              <div className={styles.profilePicture}>
                <span className={styles.profileInitial}>{user.username.charAt(0).toUpperCase()}</span>
              </div>
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>{user.username}</span>
                <span className={styles.profileId}>#{user.id.slice(-5)}</span>
              </div>
              <span className={styles.dropdownIcon}>▼</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className={styles.content}>
          <div className={styles.contentGrid}>
            {/* Left Column - Progress Tracker */}
            <div className={styles.leftColumn}>
              {/* Progress Overview */}
              <section className={styles.progressSection}>
                <div className={styles.progressContainer}>
                  <div className={styles.progressCircle}>
                    <svg className={styles.progressSvg} viewBox="0 0 200 200">
                      {/* Background circle */}
                      <circle
                        cx="100"
                        cy="100"
                        r="90"
                        fill="none"
                        stroke="#374151"
                        strokeWidth="20"
                      />
                      {/* Solved progress */}
                      <circle
                        cx="100"
                        cy="100"
                        r="90"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="20"
                        strokeDasharray={`${(courseProgress.solved / courseProgress.total) * 565.48} 565.48`}
                        strokeDashoffset="141.37"
                        transform="rotate(-90 100 100)"
                        className={styles.progressSolved}
                      />
                      {/* Attempting progress */}
                      <circle
                        cx="100"
                        cy="100"
                        r="90"
                        fill="none"
                        stroke="#06b6d4"
                        strokeWidth="20"
                        strokeDasharray={`${(courseProgress.attempting / courseProgress.total) * 565.48} 565.48`}
                        strokeDashoffset={`${141.37 - (courseProgress.solved / courseProgress.total) * 565.48}`}
                        transform="rotate(-90 100 100)"
                        className={styles.progressAttempting}
                      />
                    </svg>
                    
                    <div className={styles.progressCenter}>
                      <div className={styles.progressNumbers}>
                        <span className={styles.progressSolvedNumber}>{courseProgress.solved}</span>
                        <span className={styles.progressTotal}>/{courseProgress.total}</span>
                      </div>
                      <div className={styles.progressStatus}>
                        <span className={styles.statusSolved}>✅ Solved</span>
                        <span className={styles.statusAttempting}>{courseProgress.attempting} Attempting</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Difficulty Breakdown */}
              <section className={styles.difficultySection}>
                <h3 className={styles.sectionTitle}>Difficulty Breakdown</h3>
                <div className={styles.difficultyCards}>
                  <div className={`${styles.difficultyCard} ${styles.easyCard}`}>
                    <div className={styles.difficultyHeader}>
                      <span className={styles.difficultyLabel}>Easy</span>
                      <div className={styles.difficultyProgress}>
                        <div 
                          className={styles.difficultyProgressBar}
                          style={{ width: `${calculateDifficultyProgress(courseProgress.easy.solved, courseProgress.easy.total)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className={styles.difficultyNumbers}>
                      {courseProgress.easy.solved}/{courseProgress.easy.total}
                    </div>
                  </div>
                  
                  <div className={`${styles.difficultyCard} ${styles.mediumCard}`}>
                    <div className={styles.difficultyHeader}>
                      <span className={styles.difficultyLabel}>Med.</span>
                      <div className={styles.difficultyProgress}>
                        <div 
                          className={styles.difficultyProgressBar}
                          style={{ width: `${calculateDifficultyProgress(courseProgress.medium.solved, courseProgress.medium.total)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className={styles.difficultyNumbers}>
                      {courseProgress.medium.solved}/{courseProgress.medium.total}
                    </div>
                  </div>
                  
                  <div className={`${styles.difficultyCard} ${styles.hardCard}`}>
                    <div className={styles.difficultyHeader}>
                      <span className={styles.difficultyLabel}>Hard</span>
                      <div className={styles.difficultyProgress}>
                        <div 
                          className={styles.difficultyProgressBar}
                          style={{ width: `${calculateDifficultyProgress(courseProgress.hard.solved, courseProgress.hard.total)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className={styles.difficultyNumbers}>
                      {courseProgress.hard.solved}/{courseProgress.hard.total}
                    </div>
                  </div>
                </div>
              </section>

              {/* Course Stats */}
              <section className={styles.statsSection}>
                <h3 className={styles.sectionTitle}>Course Statistics</h3>
                <div className={styles.statsGrid}>
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>⏱️</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>24h</span>
                      <span className={styles.statLabel}>Time Spent</span>
                    </div>
                  </div>
                  
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>🔥</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>7</span>
                      <span className={styles.statLabel}>Day Streak</span>
                    </div>
                  </div>
                  
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>🏆</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>3</span>
                      <span className={styles.statLabel}>Badges</span>
                    </div>
                  </div>
                  
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>📈</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>85%</span>
                      <span className={styles.statLabel}>Accuracy</span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column - Course Content */}
            <div className={styles.rightColumn}>
              {/* Course Navigation */}
              <section className={styles.courseNavSection}>
                <div className={styles.courseNavTabs}>
                  <button className={`${styles.navTab} ${styles.activeNavTab}`}>
                    Overview
                  </button>
                  <button className={styles.navTab}>
                    Documentation
                  </button>
                  <button className={styles.navTab}>
                    Roadmap
                  </button>
                  <button className={styles.navTab}>
                    Discussions
                  </button>
                </div>
              </section>

              {/* Documentation Section */}
              <section className={styles.documentationSection}>
                <h3 className={styles.sidebarTitle}>Documentation</h3>
                <div className={styles.docList}>
                  <div className={styles.docItem}>
                    <div className={styles.docIcon}>📖</div>
                    <div className={styles.docInfo}>
                      <span className={styles.docTitle}>Getting Started</span>
                      <span className={styles.docDescription}>Introduction to JavaScript basics</span>
                    </div>
                    <span className={styles.docStatus}>✅</span>
                  </div>
                  
                  <div className={styles.docItem}>
                    <div className={styles.docIcon}>🔧</div>
                    <div className={styles.docInfo}>
                      <span className={styles.docTitle}>Variables & Data Types</span>
                      <span className={styles.docDescription}>Understanding JS data structures</span>
                    </div>
                    <span className={styles.docStatus}>✅</span>
                  </div>
                  
                  <div className={styles.docItem}>
                    <div className={styles.docIcon}>⚡</div>
                    <div className={styles.docInfo}>
                      <span className={styles.docTitle}>Functions</span>
                      <span className={styles.docDescription}>Creating and using functions</span>
                    </div>
                    <span className={styles.docStatus}>🔄</span>
                  </div>
                  
                  <div className={styles.docItem}>
                    <div className={styles.docIcon}>🔄</div>
                    <div className={styles.docInfo}>
                      <span className={styles.docTitle}>Loops & Control Flow</span>
                      <span className={styles.docDescription}>Conditional statements and loops</span>
                    </div>
                    <span className={styles.docStatus}>⏳</span>
                  </div>
                  
                  <div className={styles.docItem}>
                    <div className={styles.docIcon}>🏗️</div>
                    <div className={styles.docInfo}>
                      <span className={styles.docTitle}>Objects & Arrays</span>
                      <span className={styles.docDescription}>Working with complex data</span>
                    </div>
                    <span className={styles.docStatus}>⏳</span>
                  </div>
                </div>
              </section>

              {/* Roadmap Section */}
              <section className={styles.roadmapSection}>
                <h3 className={styles.sidebarTitle}>Learning Roadmap</h3>
                <div className={styles.roadmapTimeline}>
                  <div className={`${styles.roadmapItem} ${styles.completed}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>JavaScript Basics</span>
                      <span className={styles.roadmapDescription}>Variables, functions, and syntax</span>
                      <span className={styles.roadmapStatus}>Completed</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.current}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>DOM Manipulation</span>
                      <span className={styles.roadmapDescription}>Working with HTML elements</span>
                      <span className={styles.roadmapStatus}>In Progress</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>Async Programming</span>
                      <span className={styles.roadmapDescription}>Promises, async/await</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>ES6+ Features</span>
                      <span className={styles.roadmapDescription}>Modern JavaScript syntax</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>Project Building</span>
                      <span className={styles.roadmapDescription}>Real-world applications</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Quick Actions */}
              <section className={styles.actionsSection}>
                <h3 className={styles.sidebarTitle}>Quick Actions</h3>
                <div className={styles.actionButtons}>
                  <button className={styles.actionButton}>
                    <span className={styles.actionIcon}>▶️</span>
                    Continue Learning
                  </button>
                  <button className={styles.actionButton}>
                    <span className={styles.actionIcon}>📝</span>
                    Take Practice Test
                  </button>
                  <button className={styles.actionButton}>
                    <span className={styles.actionIcon}>💬</span>
                    Ask Question
                  </button>
                  <button className={styles.actionButton}>
                    <span className={styles.actionIcon}>📊</span>
                    View Analytics
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
