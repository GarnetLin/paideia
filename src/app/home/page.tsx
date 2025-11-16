"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import styles from "./home.module.css";
import { useAuth } from "../../hooks/useAuth";
import { GeneratedRoadmap } from "../../services/api";
import { useRoadmapCache } from "../../contexts/RoadmapCacheContext";

interface UpcomingTask {
  id: string;
  title: string;
  course: string;
  step: string;
  icon: string;
  priority: "high" | "medium" | "low";
  roadmapId?: number;
}

export default function Home() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const {
    roadmaps,
    isLoading: isLoadingRoadmaps,
    fetchRoadmaps,
  } = useRoadmapCache();
  const hasFetched = useRef(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Fetch roadmaps from backend (only once)
  useEffect(() => {
    if (!user || isLoading) return;
    if (hasFetched.current) return;

    hasFetched.current = true;
    fetchRoadmaps(false);
  }, [user, isLoading, fetchRoadmaps]);

  // Calculate statistics from real roadmap data
  const stats = useMemo(() => {
    let coursesInProgress = 0;
    let coursesCompleted = 0;
    let totalItems = 0;
    let completedItems = 0;

    roadmaps.forEach((roadmap) => {
      const items = roadmap.items || [];
      const allCompleted =
        items.length > 0 && items.every((item) => item.completed === true);
      const someCompleted = items.some((item) => item.completed === true);

      if (allCompleted) {
        coursesCompleted++;
      } else if (someCompleted || items.length > 0) {
        coursesInProgress++;
      }

      totalItems += items.length;
      completedItems += items.filter((item) => item.completed === true).length;
    });

    return {
      coursesInProgress,
      coursesCompleted,
      certificatesEarned: coursesCompleted, // Using completed courses as certificates
      communitySupport: 0, // This would come from a different API endpoint
      totalItems,
      completedItems,
    };
  }, [roadmaps]);

  // Extract upcoming tasks from active roadmaps
  const upcomingTasks = useMemo<UpcomingTask[]>(() => {
    const tasks: UpcomingTask[] = [];

    roadmaps.forEach((roadmap) => {
      const items = roadmap.items || [];
      const sortedItems = [...items].sort((a, b) => a.order - b.order);

      // Find the first incomplete item
      const currentItem = sortedItems.find((item) => !item.completed);

      if (currentItem && currentItem.id) {
        // Get incomplete tasks from this item
        const incompleteTasks = (currentItem.tasks || []).filter(
          (t) => !t.completed
        );

        if (incompleteTasks.length > 0) {
          incompleteTasks.slice(0, 2).forEach((task, index) => {
            tasks.push({
              id: `${currentItem.id}-task-${index}`,
              title: task.title,
              course: roadmap.title || "Untitled Roadmap",
              step: currentItem.title,
              icon: index === 0 ? "⚛️" : "🔄",
              priority: index === 0 ? "high" : ("medium" as const),
              roadmapId: roadmap.id,
            });
          });
        }
      }
    });

    // Limit to 4 tasks
    return tasks.slice(0, 4);
  }, [roadmaps]);

  // Get courses with progress
  const coursesWithProgress = useMemo(() => {
    return roadmaps.map((roadmap) => {
      const items = roadmap.items || [];
      const totalItems = items.length;
      const completedItems = items.filter(
        (item) => item.completed === true
      ).length;
      const progress =
        totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

      return {
        id: roadmap.id,
        title: roadmap.title || "Untitled Roadmap",
        icon: "📚",
        progress: `${completedItems}/${totalItems} (${progress}%)`,
        completed: completedItems,
        total: totalItems,
      };
    });
  }, [roadmaps]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [isLoading, user, router]);

  if (isLoading || (isLoadingRoadmaps && roadmaps.length === 0)) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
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
      <Sidebar
        activeTab="overview"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <Header
          title="Dashboard"
          user={user}
          breadcrumb={[{ label: "Home" }]}
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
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
                    <div className={`${styles.cardIcon} ${styles.redIcon}`}>
                      📄
                    </div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>
                        {stats.coursesInProgress}
                      </span>
                      <span className={styles.cardLabel}>
                        Course in Progress
                      </span>
                    </div>
                  </div>

                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.greenIcon}`}>
                      ✅
                    </div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>
                        {stats.coursesCompleted}
                      </span>
                      <span className={styles.cardLabel}>Course Completed</span>
                    </div>
                  </div>

                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.blueIcon}`}>
                      🏆
                    </div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>
                        {stats.certificatesEarned}
                      </span>
                      <span className={styles.cardLabel}>
                        Certificates Earned
                      </span>
                    </div>
                  </div>

                  <div className={styles.overviewCard}>
                    <div className={`${styles.cardIcon} ${styles.orangeIcon}`}>
                      📚
                    </div>
                    <div className={styles.cardContent}>
                      <span className={styles.cardNumber}>
                        {stats.completedItems}/{stats.totalItems}
                      </span>
                      <span className={styles.cardLabel}>Items Completed</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Course Table */}
              <section className={styles.courseSection}>
                <h2 className={styles.sectionTitle}>
                  Course You&apos;re Taking
                </h2>
                {isLoadingRoadmaps ? (
                  <div
                    style={{
                      padding: "2rem",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    Loading courses...
                  </div>
                ) : coursesWithProgress.length > 0 ? (
                  <div className={styles.courseTable}>
                    <div className={styles.tableHeader}>
                      <span>Course Title</span>
                      <span>Lessons Completed</span>
                    </div>

                    <div className={styles.tableBody}>
                      {coursesWithProgress.map((course) => (
                        <div
                          key={course.id}
                          className={styles.tableRow}
                          onClick={() => {
                            if (course.id) {
                              router.push(`/course?roadmapId=${course.id}`);
                            }
                          }}
                          style={{ cursor: "pointer" }}
                        >
                          <div className={styles.courseInfo}>
                            <div className={styles.courseIcon}>
                              {course.icon}
                            </div>
                            <span className={styles.courseTitle}>
                              {course.title}
                            </span>
                          </div>
                          <span className={styles.progress}>
                            {course.progress}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      padding: "2rem",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    <p>No courses yet. Start by creating a course with AI!</p>
                    <button
                      onClick={() => router.push("/courses")}
                      style={{
                        marginTop: "1rem",
                        padding: "0.875rem 1.5rem",
                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "0.75rem",
                        cursor: "pointer",
                        fontSize: "0.875rem",
                        fontWeight: "600",
                        boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.5)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.4)";
                      }}
                    >
                      Go to Courses
                    </button>
                  </div>
                )}
              </section>

              {/* Recommended Courses */}
            </div>

            {/* Right Column - Sidebar */}
            <div className={styles.rightColumn}>
              {/* Upcoming Tasks */}
              <section className={styles.upcomingSection}>
                <h3 className={styles.sidebarTitle}>Upcoming Tasks</h3>
                {upcomingTasks.length > 0 ? (
                  <div className={styles.taskList}>
                    {upcomingTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`${styles.taskItem} ${
                          styles[
                            `priority${
                              task.priority.charAt(0).toUpperCase() +
                              task.priority.slice(1)
                            }`
                          ]
                        }`}
                        onClick={() => {
                          if (task.roadmapId) {
                            router.push(`/course?roadmapId=${task.roadmapId}`);
                          }
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        <div className={styles.taskIcon}>{task.icon}</div>
                        <div className={styles.taskInfo}>
                          <span className={styles.taskTitle}>{task.title}</span>
                          <span className={styles.taskCourse}>
                            {task.course}
                          </span>
                          <span className={styles.taskStep}>{task.step}</span>
                        </div>
                        <span className={styles.taskArrow}>→</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    style={{
                      padding: "1rem",
                      textAlign: "center",
                      color: "#6b7280",
                      fontSize: "0.875rem",
                    }}
                  >
                    No upcoming tasks. Great job!
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
