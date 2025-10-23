"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import styles from "./home.module.css";
import { useAuth } from "../../hooks/useAuth";

export default function Home() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  // Upcoming tasks from active roadmaps
  const upcomingTasks = [
    {
      id: "1",
      title: "Set up a React environment",
      course: "JavaScript Fundamentals",
      step: "Introduction to React",
      icon: "⚛️",
      priority: "high"
    },
    {
      id: "2", 
      title: "Implement state in a component",
      course: "JavaScript Fundamentals",
      step: "State and Lifecycle",
      icon: "🔄",
      priority: "medium"
    },
    {
      id: "3",
      title: "Create event handlers",
      course: "JavaScript Fundamentals", 
      step: "Handling Events",
      icon: "🎯",
      priority: "medium"
    },
    {
      id: "4",
      title: "Style components with CSS",
      course: "JavaScript Fundamentals",
      step: "Styling in React", 
      icon: "🎨",
      priority: "low"
    }
  ];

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
      <Sidebar activeTab="overview" />
      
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
                  </div>
                  
                  <div className={styles.tableRow}>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseIcon}>🎨</div>
                      <span className={styles.courseTitle}>UX Design Certificate</span>
                    </div>
                    <span className={styles.progress}>18/40 (48%)</span>
                 
                  </div>
                  
                  <div className={styles.tableRow}>
                    <div className={styles.courseInfo}>
                      <div className={styles.courseIcon}>📊</div>
                      <span className={styles.courseTitle}>SEO Experts from Zero</span>
                    </div>
                    <span className={styles.progress}>21/23 (97%)</span>
                   
                  </div>
                  
                  <div 
                    className={styles.tableRow}
                    onClick={() => {
                      console.log('Attempting to navigate to course page');
                      router.push('/course');
                    }}
                  >
                    <div className={styles.courseInfo}>
                      <div className={styles.courseIcon}>📋</div>
                      <span className={styles.courseTitle}>JavaScript Fundamentals</span>
                    </div>
                    <span className={styles.progress}>151/3721 (4%)</span>
                  
                  </div>
                </div>
              </section>

              {/* Recommended Courses */}
             
            
            </div>

            {/* Right Column - Sidebar */}
            <div className={styles.rightColumn}>
              {/* Upcoming Tasks */}
              <section className={styles.upcomingSection}>
                <h3 className={styles.sidebarTitle}>Upcoming Tasks</h3>
                <div className={styles.taskList}>
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className={`${styles.taskItem} ${styles[`priority${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}`]}`}>
                      <div className={styles.taskIcon}>{task.icon}</div>
                      <div className={styles.taskInfo}>
                        <span className={styles.taskTitle}>{task.title}</span>
                        <span className={styles.taskCourse}>{task.course}</span>
                        <span className={styles.taskStep}>{task.step}</span>
                      </div>
                      <span className={styles.taskArrow}>→</span>
                    </div>
                  ))}
                </div>
              </section>

            
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
