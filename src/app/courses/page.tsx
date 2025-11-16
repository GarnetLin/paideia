"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import styles from "./courses.module.css";
import { useAuth } from "../../hooks/useAuth";
import {
  aiService,
  GeneratedRoadmap,
  roadmapService,
  roadmapItemService,
  RoadmapItem,
} from "../../services/api";
import { useRoadmapCache } from "../../contexts/RoadmapCacheContext";

interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  category: string;
  rating: number;
  students: number;
  price: number; // Will be 0 for free courses
  image: string;
  icon: string;
  progress?: number;
  status: "not-started" | "in-progress" | "completed";
  tags: string[];
  roadmapId?: number; // ID of the roadmap this course is based on
}

export default function Courses() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const {
    roadmaps,
    isLoading: isLoadingRoadmaps,
    fetchRoadmaps,
    updateRoadmapInCache,
  } = useRoadmapCache();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [sortBy] = useState("popular");
  const [aiPrompt, setAiPrompt] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedRoadmap, setGeneratedRoadmap] =
    useState<GeneratedRoadmap | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editedItem, setEditedItem] = useState<RoadmapItem | null>(null);
  const hasFetched = useRef(false);

  // Fetch roadmaps from backend (only once)
  useEffect(() => {
    if (!user || isLoading) return;
    if (hasFetched.current) return;

    hasFetched.current = true;
    fetchRoadmaps(false);
  }, [user, isLoading, fetchRoadmaps]);

  // Convert cached roadmaps to course format
  const courses = useMemo<Course[]>(() => {
    return roadmaps.map((roadmap) => {
      const items = roadmap.items || [];
      return {
        id: `roadmap-${roadmap.id}`,
        title: roadmap.title || "Untitled Roadmap",
        description: roadmap.description || "",
        instructor: "AI Assistant",
        duration: items.length > 0 ? `${items.length} modules` : "8 weeks",
        level: "Beginner" as const,
        category: "AI Generated",
        rating: 4.8,
        students: 0,
        price: 0,
        image: "/api/placeholder/300/200",
        icon: "🤖",
        progress: 0,
        status: "not-started" as const,
        tags:
          items.length > 0
            ? items
                .slice(0, 3)
                .map((item) => item.title)
                .filter(Boolean)
            : ["AI Generated"],
        roadmapId: roadmap.id,
      };
    });
  }, [roadmaps]);

  // const categories = ["All", "Web Development", "Design", "Data Science", "Marketing"];
  // const levels = ["All", "Beginner", "Intermediate", "Advanced"];

  // AI Course Generation Function - Step 1: Generate roadmap with AI
  const generateAiCourses = async () => {
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedRoadmap(null);

    try {
      // Step 1: Call the AI service to generate a roadmap structure
      const roadmap = await aiService.generateRoadmap(aiPrompt.trim());

      // Log the response for debugging
      console.log("Roadmap generated:", roadmap);

      // Store the roadmap to display it to the user
      setGeneratedRoadmap(roadmap);

      setIsGenerating(false);
      // Don't close modal yet, keep it open to show the roadmap for user approval
    } catch (err) {
      setIsGenerating(false);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to generate roadmap. Please try again.";
      setError(errorMessage);
      console.error("Error generating roadmap:", err);
    }
  };

  // Step 2: Create roadmap when user accepts
  const acceptAndCreateRoadmap = async () => {
    if (
      !generatedRoadmap ||
      !generatedRoadmap.title ||
      !generatedRoadmap.description
    ) {
      setError("Roadmap data is incomplete. Please try generating again.");
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      // Step 2: Create the roadmap in the backend
      const createdRoadmap = await roadmapService.createRoadmap({
        title: generatedRoadmap.title,
        description: generatedRoadmap.description,
      });

      console.log("Roadmap created:", createdRoadmap);

      // Step 3: Create all roadmap items
      const roadmapItems = generatedRoadmap.items || [];
      if (roadmapItems.length > 0 && createdRoadmap.id) {
        try {
          // Create all items in parallel
          await Promise.all(
            roadmapItems.map((item, index) =>
              roadmapItemService.createRoadmapItem(createdRoadmap.id!, {
                title: item.title,
                description: item.description,
                order: item.order || index + 1,
                tasks: item.tasks || [],
                documentation: item.documentation || [],
                resources: item.resources || [],
              })
            )
          );
          console.log(`Created ${roadmapItems.length} roadmap items`);
        } catch (itemError) {
          console.error("Error creating roadmap items:", itemError);
          // Don't fail the entire operation, but log the error
          setError(
            "Roadmap created but some items failed to save. Please try again."
          );
        }
      }

      // Refresh roadmap from backend to include newly created items/details
      let refreshedRoadmap = createdRoadmap;
      if (createdRoadmap.id) {
        try {
          refreshedRoadmap = await roadmapService.getRoadmapById(
            createdRoadmap.id
          );
        } catch (refreshError) {
          console.error(
            "Error fetching refreshed roadmap after creation:",
            refreshError
          );
        }
      }

      // Update cache with the refreshed roadmap (contains items + metadata)
      updateRoadmapInCache(refreshedRoadmap);

      // Force refresh from backend to ensure most recent data (items, metadata)
      try {
        await fetchRoadmaps(true);
      } catch (refreshError) {
        console.error(
          "Error refreshing roadmaps after creation:",
          refreshError
        );
      }

      setGeneratedRoadmap(null);
      setAiPrompt("");
      setIsAiModalOpen(false);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to create roadmap. Please try again.";
      setError(errorMessage);
      console.error("Error creating roadmap:", err);
    } finally {
      setIsCreating(false);
    }
  };

  // Filter and sort courses
  const filteredCourses = courses
    .filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.tags.some((tag) =>
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        );
      const matchesCategory =
        selectedCategory === "All" || course.category === selectedCategory;
      const matchesLevel =
        selectedLevel === "All" || course.level === selectedLevel;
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
      router.push("/");
    }
  }, [isLoading, user, router]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isAiModalOpen) {
        setIsAiModalOpen(false);
      }
    };

    if (isAiModalOpen) {
      document.addEventListener("keydown", handleEsc);
      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isAiModalOpen]);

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
        activeTab="courses"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <Header
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title="Courses"
          user={user}
          breadcrumb={[{ label: "Home", href: "/home" }, { label: "Courses" }]}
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

                <button
                  className={styles.aiButton}
                  onClick={() => setIsAiModalOpen(true)}
                >
                  <span className={styles.aiButtonIcon}>🤖</span>
                  <span>Create Course with AI</span>
                </button>
              </div>

              {/* Course Grid */}
              <div className={styles.courseGrid}>
                {filteredCourses.map((course) => (
                  <div key={course.id} className={styles.courseCard}>
                    <div className={styles.courseImage}>
                      <div className={styles.courseIcon}>{course.icon}</div>
                      <div className={styles.courseOverlay}>
                        <div className={styles.courseStatus}>
                          {course.status === "completed" && (
                            <span className={styles.completedBadge}>
                              ✅ Completed
                            </span>
                          )}
                          {course.status === "in-progress" && (
                            <span className={styles.progressBadge}>
                              🔄 In Progress
                            </span>
                          )}
                          {course.status === "not-started" && (
                            <span className={styles.newBadge}>🆕 New</span>
                          )}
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

                      <p className={styles.courseDescription}>
                        {course.description}
                      </p>

                      <div className={styles.courseTags}>
                        {course.tags.map((tag, index) => (
                          <span key={index} className={styles.tag}>
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className={styles.courseFooter}>
                        <div className={styles.courseStatus}>
                          {course.status === "completed" && (
                            <span className={styles.completedStatus}>
                              ✅ Completed
                            </span>
                          )}
                          {course.status === "in-progress" && (
                            <span className={styles.progressStatus}>
                              🔄 In Progress
                            </span>
                          )}
                          {course.status === "not-started" && (
                            <span className={styles.newStatus}>
                              🆕 New Course
                            </span>
                          )}
                        </div>
                        <button
                          className={`${styles.viewButton} ${
                            course.status === "in-progress"
                              ? styles.continueButton
                              : ""
                          }`}
                          onClick={() => {
                            // If course has a roadmap ID, navigate to course page with roadmap ID
                            if (course.roadmapId) {
                              router.push(
                                `/course?roadmapId=${course.roadmapId}`
                              );
                            } else if (course.status === "in-progress") {
                              router.push("/course");
                            } else {
                              // Start course
                              console.log("Start course:", course.id);
                            }
                          }}
                        >
                          {course.status === "completed"
                            ? "Review"
                            : course.status === "in-progress"
                            ? "Continue"
                            : "Start Course"}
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
                    Try adjusting your search terms or filters to find what
                    you&apos;re looking for.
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
          </div>
        </main>

        {/* AI Modal */}
        {isAiModalOpen && (
          <div
            className={styles.modalOverlay}
            onClick={() => setIsAiModalOpen(false)}
          >
            <div
              className={styles.modalContent}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3 className={styles.modalTitle}>Advance your knowledge!</h3>
                <button
                  className={styles.modalCloseButton}
                  onClick={() => setIsAiModalOpen(false)}
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              <div className={styles.modalBody}>
                <div className={styles.aiInfoSection}>
                  <h4 className={styles.aiInfoTitle}>Create Your Course</h4>
                  <p className={styles.aiInfoDescription}>
                    Enter a topic you want to learn about and we&apos;ll
                    generate a personalized course for you.
                  </p>
                  <div className={styles.aiFeatures}>
                    <div className={styles.aiFeature}>
                      <span className={styles.aiFeatureIcon}>🎯</span>
                      <span className={styles.aiFeatureText}>
                        Personalized content
                      </span>
                    </div>
                    <div className={styles.aiFeature}>
                      <span className={styles.aiFeatureIcon}>📚</span>
                      <span className={styles.aiFeatureText}>
                        Comprehensive learning
                      </span>
                    </div>
                    <div className={styles.aiFeature}>
                      <span className={styles.aiFeatureIcon}>⚡</span>
                      <span className={styles.aiFeatureText}>
                        Instant generation
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.aiPromptSection}>
                  {error && <div className={styles.errorMessage}>{error}</div>}
                  <div className={styles.aiInputGroup}>
                    <textarea
                      placeholder="e.g., Machine Learning, Photography, Cooking..."
                      value={aiPrompt}
                      onChange={(e) => {
                        setAiPrompt(e.target.value);
                        setError(null);
                      }}
                      className={styles.aiInput}
                      rows={4}
                    />
                    <button
                      className={styles.generateButton}
                      onClick={generateAiCourses}
                      disabled={!aiPrompt.trim() || isGenerating}
                    >
                      {isGenerating ? "Generating..." : "Generate"}
                    </button>
                  </div>
                </div>

                {isGenerating && (
                  <div className={styles.aiGenerating}>
                    <div className={styles.aiGeneratingAnimation}>
                      {/* Floating particles */}
                      <div
                        className={styles.aiParticle}
                        style={
                          {
                            "--delay": "0s",
                            "--x": "20px",
                            "--y": "-30px",
                          } as React.CSSProperties
                        }
                      ></div>
                      <div
                        className={styles.aiParticle}
                        style={
                          {
                            "--delay": "0.3s",
                            "--x": "-25px",
                            "--y": "-20px",
                          } as React.CSSProperties
                        }
                      ></div>
                      <div
                        className={styles.aiParticle}
                        style={
                          {
                            "--delay": "0.6s",
                            "--x": "30px",
                            "--y": "25px",
                          } as React.CSSProperties
                        }
                      ></div>
                      <div
                        className={styles.aiParticle}
                        style={
                          {
                            "--delay": "0.9s",
                            "--x": "-20px",
                            "--y": "30px",
                          } as React.CSSProperties
                        }
                      ></div>
                      <div
                        className={styles.aiParticle}
                        style={
                          {
                            "--delay": "1.2s",
                            "--x": "15px",
                            "--y": "-25px",
                          } as React.CSSProperties
                        }
                      ></div>

                      {/* Multiple spinner rings */}
                      <div className={styles.aiSpinnerRing}></div>
                      <div className={styles.aiSpinnerRing2}></div>
                      <div className={styles.aiSpinnerRing3}></div>

                      {/* Main spinner */}
                      <div className={styles.aiSpinner}>
                        <div className={styles.aiSpinnerInner}></div>
                      </div>

                      {/* Center AI icon */}
                      <div className={styles.aiIcon}>🤖</div>
                    </div>
                    <h4 className={styles.aiGeneratingTitle}>
                      <span className={styles.aiTitleText}>
                        AI is crafting your course
                      </span>
                      <span className={styles.aiTitleDots}>
                        <span className={styles.aiTitleDot}>.</span>
                        <span className={styles.aiTitleDot}>.</span>
                        <span className={styles.aiTitleDot}>.</span>
                      </span>
                    </h4>
                    <p className={styles.aiGeneratingText}>
                      <span className={styles.aiTextShimmer}>
                        Analyzing your topic
                      </span>
                      <span className={styles.aiTextSeparator}> • </span>
                      <span className={styles.aiTextShimmer}>
                        Creating modules
                      </span>
                      <span className={styles.aiTextSeparator}> • </span>
                      <span className={styles.aiTextShimmer}>
                        Building roadmap
                      </span>
                    </p>
                    <div className={styles.aiProgressBar}>
                      <div className={styles.aiProgressFill}></div>
                    </div>
                  </div>
                )}

                {generatedRoadmap && (
                  <div className={styles.roadmapDisplay}>
                    <h4 className={styles.roadmapDisplayTitle}>
                      Generated Roadmap
                    </h4>
                    <div className={styles.roadmapInfo}>
                      <p>
                        <strong>Title:</strong>{" "}
                        {generatedRoadmap.title || "N/A"}
                      </p>
                      <p>
                        <strong>Description:</strong>{" "}
                        {generatedRoadmap.description || "N/A"}
                      </p>
                      {generatedRoadmap.items &&
                        generatedRoadmap.items.length > 0 && (
                          <div className={styles.roadmapItems}>
                            <p>
                              <strong>
                                Items ({generatedRoadmap.items.length}):
                              </strong>
                            </p>
                            <ul className={styles.roadmapItemsList}>
                              {generatedRoadmap.items.map(
                                (item, index: number) => (
                                  <li
                                    key={index}
                                    className={styles.roadmapItem}
                                  >
                                    {editingItemIndex === index ? (
                                      <div className={styles.roadmapItemEdit}>
                                        <input
                                          type="text"
                                          value={editedItem?.title || ""}
                                          onChange={(e) =>
                                            setEditedItem({
                                              ...editedItem!,
                                              title: e.target.value,
                                            })
                                          }
                                          className={styles.roadmapItemInput}
                                          placeholder="Item title"
                                        />
                                        <textarea
                                          value={editedItem?.description || ""}
                                          onChange={(e) =>
                                            setEditedItem({
                                              ...editedItem!,
                                              description: e.target.value,
                                            })
                                          }
                                          className={styles.roadmapItemTextarea}
                                          placeholder="Item description"
                                          rows={3}
                                        />
                                        <div
                                          className={
                                            styles.roadmapItemEditActions
                                          }
                                        >
                                          <button
                                            className={styles.saveItemButton}
                                            onClick={() => {
                                              if (
                                                editedItem &&
                                                generatedRoadmap.items
                                              ) {
                                                const updatedItems = [
                                                  ...generatedRoadmap.items,
                                                ];
                                                updatedItems[index] =
                                                  editedItem;
                                                setGeneratedRoadmap({
                                                  ...generatedRoadmap,
                                                  items: updatedItems,
                                                });
                                                setEditingItemIndex(null);
                                                setEditedItem(null);
                                              }
                                            }}
                                          >
                                            Save
                                          </button>
                                          <button
                                            className={styles.cancelItemButton}
                                            onClick={() => {
                                              setEditingItemIndex(null);
                                              setEditedItem(null);
                                            }}
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <div
                                          className={styles.roadmapItemContent}
                                        >
                                          <strong>
                                            {item.title || `Item ${index + 1}`}
                                          </strong>
                                          {item.description && (
                                            <p>{item.description}</p>
                                          )}
                                          {item.order && (
                                            <span
                                              className={styles.roadmapOrder}
                                            >
                                              Order: {item.order}
                                            </span>
                                          )}
                                        </div>
                                        <button
                                          className={styles.editItemButton}
                                          onClick={() => {
                                            setEditingItemIndex(index);
                                            setEditedItem({ ...item });
                                          }}
                                        >
                                          Edit
                                        </button>
                                      </>
                                    )}
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        )}
                    </div>
                    <div className={styles.roadmapActions}>
                      <button
                        className={styles.acceptButton}
                        onClick={acceptAndCreateRoadmap}
                        disabled={isCreating}
                      >
                        {isCreating ? (
                          <>
                            <span className={styles.buttonSpinner}></span>
                            Creating...
                          </>
                        ) : (
                          "Accept & Create Roadmap"
                        )}
                      </button>
                      <button
                        className={styles.rejectButton}
                        onClick={() => {
                          setGeneratedRoadmap(null);
                          setError(null);
                        }}
                        disabled={isCreating}
                      >
                        Regenerate
                      </button>
                    </div>
                    {error && (
                      <div
                        className={styles.errorMessage}
                        style={{ marginTop: "1rem" }}
                      >
                        {error}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
