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
                        <svg className={styles.progressRing} viewBox="0 0 280 280">
                          {/* Background semicircle */}
                          <path
                            d="M 28 140 A 112 112 0 0 1 252 140"
                            fill="none"
                            stroke="#9ca3af"
                            strokeWidth="20"
                            strokeLinecap="round"
                          />
                          {/* Documentation progress (teal) */}
                          <path
                            d="M 28 140 A 112 112 0 0 1 252 140"
                            fill="none"
                            stroke="#14b8a6"
                            strokeWidth="20"
                            strokeLinecap="round"
                            strokeDasharray={`${(courseProgress.documentation.solved / courseProgress.documentation.total) * 351.86} 351.86`}
                            strokeDashoffset="0"
                            className={styles.documentationProgress}
                          />
                          {/* Resources progress (yellow) */}
                          <path
                            d="M 28 140 A 112 112 0 0 1 252 140"
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth="20"
                            strokeLinecap="round"
                            strokeDasharray={`${(courseProgress.resources.solved / courseProgress.resources.total) * 351.86} 351.86`}
                            strokeDashoffset={`${-((courseProgress.documentation.solved / courseProgress.documentation.total) * 351.86)}`}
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

              {/* Learning Roadmap */}
              <section className={styles.roadmapSection}>
                <h3 className={styles.sectionTitle}>Learning Roadmap</h3>
                <div className={styles.roadmapTimeline}>
                  <div className={`${styles.roadmapItem} ${styles.completed}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>JavaScript Basics</span>
                      <span className={styles.roadmapDescription}>Variables, functions, and syntax fundamentals</span>
                      <span className={styles.roadmapStatus}>Completed</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.current}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>DOM Manipulation</span>
                      <span className={styles.roadmapDescription}>Working with HTML elements and event handling</span>
                      <span className={styles.roadmapStatus}>In Progress</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>Async Programming</span>
                      <span className={styles.roadmapDescription}>Promises, async/await, and asynchronous operations</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>ES6+ Features</span>
                      <span className={styles.roadmapDescription}>Modern JavaScript syntax and advanced concepts</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>Project Building</span>
                      <span className={styles.roadmapDescription}>Real-world applications and portfolio projects</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>Testing & Debugging</span>
                      <span className={styles.roadmapDescription}>Unit testing, debugging techniques, and best practices</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
                  </div>
                  
                  <div className={`${styles.roadmapItem} ${styles.upcoming}`}>
                    <div className={styles.roadmapDot}></div>
                    <div className={styles.roadmapContent}>
                      <span className={styles.roadmapTitle}>Performance Optimization</span>
                      <span className={styles.roadmapDescription}>Code optimization, performance monitoring, and best practices</span>
                      <span className={styles.roadmapStatus}>Upcoming</span>
                    </div>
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
