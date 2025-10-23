"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import styles from "./courses.module.css";
import { useAuth } from "../../hooks/useAuth";

interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  rating: number;
  students: number;
  price: number; // Will be 0 for free courses
  image: string;
  icon: string;
  progress?: number;
  status: 'not-started' | 'in-progress' | 'completed';
  tags: string[];
}

export default function Courses() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [sortBy] = useState("popular");
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiSidebar, setShowAiSidebar] = useState(true);

  // Sample course data
  const [courses, setCourses] = useState<Course[]>([
 
    {
      id: "1",
      title: "JavaScript Fundamentals",
      description: "Master the fundamentals of JavaScript programming from variables to advanced concepts.",
      instructor: "Alex Thompson",
      duration: "10 weeks",
      level: "Beginner",
      category: "Web Development",
      rating: 4.6,
      students: 18750,
      price: 0,
      image: "/api/placeholder/300/200",
      icon: "📋",
      progress: 4,
      status: "in-progress",
      tags: ["JavaScript", "Programming", "Frontend"]
    },
    {
      id: "2",
      title: "SEO Experts from Zero",
      description: "Learn search engine optimization strategies to boost your website's visibility and rankings.",
      instructor: "Lisa Wang",
      duration: "6 weeks",
      level: "Beginner",
      category: "Marketing",
      rating: 4.5,
      students: 9650,
      price: 0,
      image: "/api/placeholder/300/200",
      icon: "📊",
      progress: 97,
      status: "in-progress",
      tags: ["SEO", "Marketing", "Analytics"]
    },
    {
      id: "3",
      title: "Advanced React Patterns",
      description: "Deep dive into advanced React patterns, performance optimization, and testing strategies.",
      instructor: "David Kim",
      duration: "8 weeks",
      level: "Advanced",
      category: "Web Development",
      rating: 4.9,
      students: 8750,
      price: 0,
      image: "/api/placeholder/300/200",
      icon: "⚡",
      progress: 0,
      status: "not-started",
      tags: ["React", "Advanced", "Performance"]
    },
  ]);

  // const categories = ["All", "Web Development", "Design", "Data Science", "Marketing"];
  // const levels = ["All", "Beginner", "Intermediate", "Advanced"];

  // AI Course Generation Function
  const generateAiCourses = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    
    // Simulate AI course generation (replace with actual AI API call)
    setTimeout(() => {
      const generatedCourse: Course = {
        id: `ai-${Date.now()}`,
        title: `${aiPrompt} Course`,
        description: `Learn ${aiPrompt} with hands-on projects and real-world examples. This comprehensive course covers everything you need to know about ${aiPrompt}.`,
        instructor: "AI Assistant",
        duration: "8 weeks",
        level: "Beginner",
        category: "AI Generated",
        rating: 4.8,
        students: 0,
        price: 0,
        image: "/api/placeholder/300/200",
        icon: "🤖",
        progress: 0,
        status: "not-started",
        tags: [aiPrompt, "AI Generated"]
      };
      
      // Add generated course to the main courses array
      setCourses(prevCourses => [...prevCourses, generatedCourse]);
      setIsGenerating(false);
    }, 2000);
  };

  // Filter and sort courses
  const filteredCourses = courses
    .filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
      const matchesLevel = selectedLevel === "All" || course.level === selectedLevel;
      return matchesSearch && matchesCategory && matchesLevel;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "popular":
          return b.students - a.students;
        case "rating":
          return b.rating - a.rating;
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "newest":
          return b.id.localeCompare(a.id);
        default:
          return 0;
      }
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
          title="Courses" 
          user={user}
          breadcrumb={[
            { label: "Home", href: "/home" },
            { label: "Courses" }
          ]}
        />

        {/* Content Area */}
        <main className={styles.content}>
          <div className={styles.contentLayout}>
            {/* Main Content */}
            <div className={styles.mainContentArea}>
              {/* Search and Filters */}
              <div className={styles.filtersSection}>
            <div className={styles.searchBar}>
              <div className={styles.searchIcon}>🔍</div>
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>

           
          </div>

  

          {/* Course Grid */}
          <div className={styles.courseGrid}>
            {filteredCourses.map((course) => (
              <div key={course.id} className={styles.courseCard}>
                <div className={styles.courseImage}>
                  <div className={styles.courseIcon}>{course.icon}</div>
                  <div className={styles.courseOverlay}>
                    <div className={styles.courseStatus}>
                      {course.status === 'completed' && <span className={styles.completedBadge}>✅ Completed</span>}
                      {course.status === 'in-progress' && <span className={styles.progressBadge}>🔄 In Progress</span>}
                      {course.status === 'not-started' && <span className={styles.newBadge}>🆕 New</span>}
                    </div>
                    {course.progress && course.progress > 0 && (
                      <div className={styles.progressBar}>
                        <div 
                          className={styles.progressFill}
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                </div>

                <div className={styles.courseContent}>
                  <div className={styles.courseHeader}>
                    <h3 className={styles.courseTitle}>{course.title}</h3>
                  </div>

                  <p className={styles.courseDescription}>{course.description}</p>

                  <div className={styles.courseTags}>
                    {course.tags.map((tag, index) => (
                      <span key={index} className={styles.tag}>{tag}</span>
                    ))}
                  </div>

                  <div className={styles.courseFooter}>
                    <div className={styles.courseStatus}>
                      {course.status === 'completed' && <span className={styles.completedStatus}>✅ Completed</span>}
                      {course.status === 'in-progress' && <span className={styles.progressStatus}>🔄 In Progress</span>}
                      {course.status === 'not-started' && <span className={styles.newStatus}>🆕 New Course</span>}
                    </div>
                    <button 
                      className={`${styles.viewButton} ${course.status === 'in-progress' ? styles.continueButton : ''}`}
                      onClick={() => {
                        if (course.status === 'in-progress') {
                          router.push('/course');
                        } else {
                          // Start course
                          console.log('Start course:', course.id);
                        }
                      }}
                    >
                      {course.status === 'completed' ? 'Review' : 
                       course.status === 'in-progress' ? 'Continue' : 'Start Course'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

              {/* Empty State */}
              {filteredCourses.length === 0 && (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>🔍</div>
                  <h3 className={styles.emptyTitle}>No courses found</h3>
                  <p className={styles.emptyDescription}>
                    Try adjusting your search terms or filters to find what you&apos;re looking for.
                  </p>
                  <button 
                    className={styles.clearFiltersButton}
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedCategory("All");
                      setSelectedLevel("All");
                    }}
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>

            {/* AI Sidebar */}
            <div className={`${styles.aiSidebar} ${showAiSidebar ? styles.expanded : ''}`}>
              <div className={styles.aiSidebarHeader}>
                <h3 className={styles.aiTitle}>Advance your knowledge!</h3>
                {/* <button 
                  className={styles.toggleAiButton}
                  onClick={() => setShowAiSidebar(!showAiSidebar)}
                >
                  {showAiSidebar ? 'Hide' : 'Show'}
                </button> */}
              </div>
              
              {showAiSidebar && (
                <div className={styles.aiContent}>
                  <div className={styles.aiInfoSection}>
                    <h4 className={styles.aiInfoTitle}>Create Your Course</h4>
                    <p className={styles.aiInfoDescription}>
                      Enter a topic you want to learn about and we&apos;ll generate a personalized course for you.
                    </p>
                    <div className={styles.aiFeatures}>
                      <div className={styles.aiFeature}>
                        <span className={styles.aiFeatureIcon}>🎯</span>
                        <span className={styles.aiFeatureText}>Personalized content</span>
                      </div>
                      <div className={styles.aiFeature}>
                        <span className={styles.aiFeatureIcon}>📚</span>
                        <span className={styles.aiFeatureText}>Comprehensive learning</span>
                      </div>
                      <div className={styles.aiFeature}>
                        <span className={styles.aiFeatureIcon}>⚡</span>
                        <span className={styles.aiFeatureText}>Instant generation</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.aiPromptSection}>
                    <div className={styles.aiInputGroup}>
                      <textarea
                        placeholder="e.g., Machine Learning, Photography, Cooking..."
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        className={styles.aiInput}
                        rows={4}
                      />
                      <button 
                        className={styles.generateButton}
                        onClick={generateAiCourses}
                        disabled={!aiPrompt.trim() || isGenerating}
                      >
                        {isGenerating ? 'Generating...' : 'Generate'}
                      </button>
                    </div>
                  </div>

                  {isGenerating && (
                    <div className={styles.aiGenerating}>
                      <div className={styles.aiSpinner}></div>
                      <p className={styles.aiGeneratingText}>Generating courses...</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
