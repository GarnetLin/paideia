"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import styles from "./course.module.css";
import { useAuth } from "../../hooks/useAuth";


interface CourseProgress {
  solved: number;
  total: number;
  documentation: { solved: number; total: number };
  resources: { solved: number; total: number };
}

export default function CourseDetails() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [courseProgress] = useState<CourseProgress>({
    solved: 150,
    total: 335,
    documentation: { solved: 60, total: 135 },
    resources: { solved: 90, total: 200 }
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/');
    }
  }, [isLoading, user, router]);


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

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <Header 
          title="JavaScript Fundamentals" 
          user={user}
          breadcrumb={[
            { label: "Courses", href: "/home" },
            { label: "JavaScript Fundamentals" }
          ]}
        />

        {/* Content Area */}
        <main className={styles.content}>
          <div className={styles.contentGrid}>
            {/* Left Column - Course Progress */}
            <div className={styles.leftColumn}>
       

              {/* Resources & Progress Overview */}
              <section className={styles.resourcesSection}>
                <h3 className={styles.sectionTitle}>Resources & Progress</h3>
                <div className={styles.resourcesContainer}>
                  {/* Main Progress Card */}
            

                  {/* Progress Breakdown Cards */}
                  <div className={styles.difficultyBreakdown}>
                    <div className={`${styles.difficultyCard} ${styles.documentationCard}`}>
                      <div className={styles.difficultyLabel}>Documentation</div>
                      <div className={styles.difficultyNumbers}>{courseProgress.documentation.solved}/{courseProgress.documentation.total}</div>
                    </div>
                    
                    <div className={`${styles.difficultyCard} ${styles.resourcesCard}`}>
                      <div className={styles.difficultyLabel}>Resources</div>
                      <div className={styles.difficultyNumbers}>{courseProgress.resources.solved}/{courseProgress.resources.total}</div>
                    </div>
                  </div>

                  <div className={styles.mainProgressCard}>
                    <div className={styles.progressVisual}>
                      <div className={styles.circularProgress}>
                        <svg className={styles.progressRing} viewBox="0 0 200 200">
                          {/* Background semicircle */}
                          <path
                            d="M 20 100 A 80 80 0 0 1 180 100"
                            fill="none"
                            stroke="#9ca3af"
                            strokeWidth="16"
                            strokeLinecap="round"
                          />
                          {/* Documentation progress (teal) */}
                          <path
                            d="M 20 100 A 80 80 0 0 1 180 100"
                            fill="none"
                            stroke="#14b8a6"
                            strokeWidth="16"
                            strokeLinecap="round"
                            strokeDasharray={`${(courseProgress.documentation.solved / courseProgress.documentation.total) * 251.33} 251.33`}
                            strokeDashoffset="0"
                            className={styles.documentationProgress}
                          />
                          {/* Resources progress (yellow) */}
                          <path
                            d="M 20 100 A 80 80 0 0 1 180 100"
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth="16"
                            strokeLinecap="round"
                            strokeDasharray={`${(courseProgress.resources.solved / courseProgress.resources.total) * 251.33} 251.33`}
                            strokeDashoffset={`${-((courseProgress.documentation.solved / courseProgress.documentation.total) * 251.33)}`}
                            className={styles.resourcesProgress}
                          />
                        </svg>
                        
                        <div className={styles.progressCenter}>
                          <div className={styles.mainProgressNumber}>{courseProgress.solved}</div>
                          <div className={styles.mainProgressTotal}>/{courseProgress.total}</div>
                          <div className={styles.progressStatus}>
                            <span className={styles.solvedStatus}>Completed</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

            

            </div>

            {/* Right Column - Course Information */}
            <div className={styles.rightColumn}>
              {/* Course Statistics */}
              <section className={styles.statsSection}>
                <h3 className={styles.sidebarTitle}>Course Statistics</h3>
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
                    <div className={styles.statIcon}>📈</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>85%</span>
                      <span className={styles.statLabel}>Accuracy</span>
                    </div>
                  </div>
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
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
