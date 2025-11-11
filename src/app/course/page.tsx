"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import styles from "./course.module.css";
import { useAuth } from "../../hooks/useAuth";
import {
  roadmapItemService,
  GeneratedRoadmap,
  RoadmapItemWithContent,
} from "../../services/api";
import { useRoadmapCache } from "../../contexts/RoadmapCacheContext";

interface CourseProgress {
  solved: number; // Combined completed items (tasks + resources)
  total: number; // Combined total items (tasks + resources)
  tasks: { solved: number; total: number };
  resources: { solved: number; total: number };
}

interface RoadmapStep {
  title: string;
  description: string;
  order: number;
  status: "completed" | "current" | "upcoming";
  icon: string;
  tasks: Array<{ title: string; description: string; completed?: boolean }>;
  documentation: Array<{ title: string; link: string; completed?: boolean }>;
  resources: Array<{ title: string; link: string; completed?: boolean }>;
}

interface TransformedRoadmapData {
  title: string;
  description: string;
  items: RoadmapStep[];
}

export default function CourseDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuth();
  const roadmapId = searchParams.get("roadmapId");
  const {
    getRoadmapById,
    isLoading: isLoadingRoadmapFromCache,
    updateRoadmapInCache,
  } = useRoadmapCache();

  const [selectedRoadmapStep, setSelectedRoadmapStep] = useState<number | null>(
    null
  );
  const [roadmapData, setRoadmapData] = useState<GeneratedRoadmap | null>(null);
  const [isLoadingRoadmap, setIsLoadingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [isUpdatingStep, setIsUpdatingStep] = useState<number | null>(null);
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [updatingDocId, setUpdatingDocId] = useState<string | null>(null);
  const [updatingResourceId, setUpdatingResourceId] = useState<string | null>(
    null
  );
  const [showCongratsAnimation, setShowCongratsAnimation] = useState(false);
  const hasFetched = useRef(false);

  // Fetch roadmap data from cache or backend
  useEffect(() => {
    const fetchRoadmapData = async () => {
      if (!roadmapId || !user || isLoading) {
        return;
      }

      // Check if we already have this roadmap loaded
      const numericRoadmapId = parseInt(roadmapId);
      if (Number.isNaN(numericRoadmapId)) {
        return;
      }

      if (
        hasFetched.current &&
        roadmapData?.id === numericRoadmapId &&
        roadmapData.items &&
        roadmapData.items.length > 0
      ) {
        return;
      }

      setIsLoadingRoadmap(true);
      setRoadmapError(null);
      const shouldForceRefresh =
        !hasFetched.current ||
        !roadmapData ||
        !roadmapData.items ||
        roadmapData.items.length === 0;
      hasFetched.current = true;

      try {
        // Get roadmap from cache (will fetch if not in cache)
        const roadmap = await getRoadmapById(
          numericRoadmapId,
          shouldForceRefresh
        );
        if (roadmap) {
          console.log("Loaded roadmap:", roadmap);
          setRoadmapData(roadmap);
        } else {
          setRoadmapError("Failed to load roadmap");
        }
      } catch (err) {
        console.error("Error fetching roadmap data:", err);
        setRoadmapError(
          err instanceof Error ? err.message : "Failed to load roadmap"
        );
        hasFetched.current = false;
      } finally {
        setIsLoadingRoadmap(false);
      }
    };

    fetchRoadmapData();
  }, [roadmapId, user, isLoading, getRoadmapById]);

  // Reset hasFetched when roadmapId changes
  useEffect(() => {
    hasFetched.current = false;
  }, [roadmapId]);

  // Transform backend data to UI format
  // Get items from roadmapData (which should include items in the response from getRoadmapById)
  const transformedRoadmapData: TransformedRoadmapData | null = useMemo(() => {
    if (!roadmapData) return null;

    const roadmapItems = roadmapData.items || [];
    const sortedItems = roadmapItems.sort((a, b) => a.order - b.order);

    return {
      title: roadmapData.title || "Untitled Roadmap",
      description: roadmapData.description || "",
      items: sortedItems.map((item, index): RoadmapStep => {
        // Determine status based on completed field from backend
        let status: "completed" | "current" | "upcoming" = "upcoming";

        if (item.completed === true) {
          status = "completed";
        } else {
          // Check if previous step is completed
          const previousItem = index > 0 ? sortedItems[index - 1] : null;
          if (
            index === 0 ||
            (previousItem && previousItem.completed === true)
          ) {
            status = "current";
          }
        }

        return {
          title: item.title,
          description: item.description,
          order: item.order,
          status,
          icon:
            index === 0 ? "⚛️" : index === 1 ? "🔄" : index === 2 ? "🎯" : "📚",
          tasks: item.tasks || [], // Use tasks from backend if available
          documentation: item.documentation || [], // Use documentation from backend if available
          resources: item.resources || [], // Use resources from backend if available
        };
      }),
    };
  }, [roadmapData]);

  // Use transformed data if available
  const displayRoadmapData: TransformedRoadmapData = useMemo(() => {
    return (
      transformedRoadmapData || {
        title: roadmapId ? "Loading..." : "No Roadmap",
        description: roadmapId
          ? "Loading roadmap data..."
          : "Please select a roadmap",
        items: [],
      }
    );
  }, [transformedRoadmapData, roadmapId]);

  // Check if entire roadmap is completed
  const isRoadmapCompleted = useMemo(() => {
    if (!roadmapData || !roadmapData.items || roadmapData.items.length === 0) {
      return false;
    }
    return roadmapData.items.every((item) => item.completed === true);
  }, [roadmapData]);

  // Show congratulations animation when roadmap is completed
  useEffect(() => {
    if (
      isRoadmapCompleted &&
      roadmapData &&
      roadmapData.items &&
      roadmapData.items.length > 0
    ) {
      setShowCongratsAnimation(true);
      // Auto-hide after 5 seconds
      const timer = setTimeout(() => {
        setShowCongratsAnimation(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isRoadmapCompleted, roadmapData]);

  // Calculate progress dynamically based on roadmap data
  const courseProgress = useMemo<CourseProgress>(() => {
    if (!displayRoadmapData || displayRoadmapData.items.length === 0) {
      return {
        solved: 0,
        total: 0,
        tasks: { solved: 0, total: 0 },
        resources: { solved: 0, total: 0 },
      };
    }

    // Calculate total tasks and completed tasks
    let totalTasks = 0;
    let completedTasksCount = 0;
    let totalResources = 0;
    let completedResourcesCount = 0;

    displayRoadmapData.items.forEach((item) => {
      // Count tasks
      const itemTasks = item.tasks || [];
      totalTasks += itemTasks.length;

      // Count completed tasks from backend
      itemTasks.forEach((task) => {
        if (task.completed === true) {
          completedTasksCount++;
        }
      });

      // Count resources
      const itemResources = item.resources || [];
      totalResources += itemResources.length;

      // Count completed resources from backend
      itemResources.forEach((resource) => {
        if (resource.completed === true) {
          completedResourcesCount++;
        }
      });
    });

    // Calculate overall progress (tasks + resources combined)
    const totalItems = totalTasks + totalResources;
    const completedItems = completedTasksCount + completedResourcesCount;

    return {
      solved: completedItems, // Combined completed tasks and resources
      total: totalItems, // Combined total tasks and resources
      tasks: {
        solved: completedTasksCount,
        total: totalTasks,
      },
      resources: {
        solved: completedResourcesCount,
        total: totalResources,
      },
    };
  }, [displayRoadmapData]);

  // Get current step safely
  const currentStep: RoadmapStep | undefined =
    displayRoadmapData.items.length > 0
      ? selectedRoadmapStep !== null &&
        displayRoadmapData.items[selectedRoadmapStep]
        ? displayRoadmapData.items[selectedRoadmapStep]
        : displayRoadmapData.items.find((item) => item.status === "current") ||
          displayRoadmapData.items[0]
      : undefined;

  // Helper function to check if all tasks, documentation, and resources are completed
  // Returns true only if ALL non-empty arrays have all items completed
  const areAllItemsCompleted = (item: RoadmapItemWithContent): boolean => {
    const tasks = item.tasks || [];
    const documentation = item.documentation || [];
    const resources = item.resources || [];

    // If there are no tasks, docs, or resources at all, consider it incomplete
    if (
      tasks.length === 0 &&
      documentation.length === 0 &&
      resources.length === 0
    ) {
      return false;
    }

    // Check each array: if it exists and has items, all must be completed
    const allTasksCompleted =
      tasks.length === 0 ||
      tasks.every((t: { completed?: boolean }) => t.completed === true);
    const allDocsCompleted =
      documentation.length === 0 ||
      documentation.every((d: { completed?: boolean }) => d.completed === true);
    const allResourcesCompleted =
      resources.length === 0 ||
      resources.every((r: { completed?: boolean }) => r.completed === true);

    return allTasksCompleted && allDocsCompleted && allResourcesCompleted;
  };

  // Function to toggle task completion
  const toggleTaskCompletion = async (stepIndex: number, taskIndex: number) => {
    if (!roadmapData || !roadmapData.items || !roadmapId) return;

    const sortedItems = [...(roadmapData.items || [])].sort(
      (a, b) => a.order - b.order
    );
    const item = sortedItems[stepIndex];
    if (!item || !item.id || !item.tasks) return;

    const task = item.tasks[taskIndex];
    if (!task) return;

    const currentCompleted = task.completed === true;
    const newCompleted = !currentCompleted;
    const taskId = `${item.id}-task-${taskIndex}`;

    setUpdatingTaskId(taskId);

    try {
      // Update the task in the tasks array
      const updatedTasks = [...item.tasks];
      updatedTasks[taskIndex] = { ...task, completed: newCompleted };

      // Check if all items (tasks, docs, resources) are now completed
      // This will be true if all are completed, false otherwise (including when unchecking)
      const updatedItem = { ...item, tasks: updatedTasks };
      const shouldAutoComplete = areAllItemsCompleted(updatedItem);

      // If unchecking and the item was previously completed, ensure it's marked incomplete
      // This handles the reverse case: if user unchecks a task/resource/doc, roadmap item should be incomplete
      const newCompletionStatus = shouldAutoComplete;

      // Update the roadmap item with new tasks array and completion status
      await roadmapItemService.updateRoadmapItem(item.id, {
        tasks: updatedTasks,
        completed: newCompletionStatus,
      });

      // Update local state
      const updatedRoadmap = {
        ...roadmapData!,
        items: roadmapData!.items!.map((itm) =>
          itm.id === item.id
            ? { ...itm, tasks: updatedTasks, completed: newCompletionStatus }
            : itm
        ),
      };
      setRoadmapData(updatedRoadmap);

      // Update cache
      updateRoadmapInCache(updatedRoadmap);
    } catch (err) {
      console.error("Error updating task status:", err);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Function to toggle documentation completion
  const toggleDocumentationCompletion = async (
    stepIndex: number,
    docIndex: number
  ) => {
    if (!roadmapData || !roadmapData.items || !roadmapId) return;

    const sortedItems = [...(roadmapData.items || [])].sort(
      (a, b) => a.order - b.order
    );
    const item = sortedItems[stepIndex];
    if (!item || !item.id || !item.documentation) return;

    const doc = item.documentation[docIndex];
    if (!doc) return;

    const currentCompleted = doc.completed === true;
    const newCompleted = !currentCompleted;
    const docId = `${item.id}-doc-${docIndex}`;

    setUpdatingDocId(docId);

    try {
      // Update the documentation in the documentation array
      const updatedDocs = [...item.documentation];
      updatedDocs[docIndex] = { ...doc, completed: newCompleted };

      // Check if all items (tasks, docs, resources) are now completed
      // This will be true if all are completed, false otherwise (including when unchecking)
      const updatedItem = { ...item, documentation: updatedDocs };
      const shouldAutoComplete = areAllItemsCompleted(updatedItem);

      // If unchecking and the item was previously completed, ensure it's marked incomplete
      // This handles the reverse case: if user unchecks a task/resource/doc, roadmap item should be incomplete
      const newCompletionStatus = shouldAutoComplete;

      // Update the roadmap item with new documentation array and completion status
      await roadmapItemService.updateRoadmapItem(item.id, {
        documentation: updatedDocs,
        completed: newCompletionStatus,
      });

      // Update local state
      const updatedRoadmap = {
        ...roadmapData!,
        items: roadmapData!.items!.map((itm) =>
          itm.id === item.id
            ? {
                ...itm,
                documentation: updatedDocs,
                completed: newCompletionStatus,
              }
            : itm
        ),
      };
      setRoadmapData(updatedRoadmap);

      // Update cache
      updateRoadmapInCache(updatedRoadmap);
    } catch (err) {
      console.error("Error updating documentation status:", err);
    } finally {
      setUpdatingDocId(null);
    }
  };

  // Function to toggle resource completion
  const toggleResourceCompletion = async (
    stepIndex: number,
    resourceIndex: number
  ) => {
    if (!roadmapData || !roadmapData.items || !roadmapId) return;

    const sortedItems = [...(roadmapData.items || [])].sort(
      (a, b) => a.order - b.order
    );
    const item = sortedItems[stepIndex];
    if (!item || !item.id || !item.resources) return;

    const resource = item.resources[resourceIndex];
    if (!resource) return;

    const currentCompleted = resource.completed === true;
    const newCompleted = !currentCompleted;
    const resourceId = `${item.id}-resource-${resourceIndex}`;

    setUpdatingResourceId(resourceId);

    try {
      // Update the resource in the resources array
      const updatedResources = [...item.resources];
      updatedResources[resourceIndex] = {
        ...resource,
        completed: newCompleted,
      };

      // Check if all items (tasks, docs, resources) are now completed
      // This will be true if all are completed, false otherwise (including when unchecking)
      const updatedItem = { ...item, resources: updatedResources };
      const shouldAutoComplete = areAllItemsCompleted(updatedItem);

      // If unchecking and the item was previously completed, ensure it's marked incomplete
      // This handles the reverse case: if user unchecks a task/resource/doc, roadmap item should be incomplete
      const newCompletionStatus = shouldAutoComplete;

      // Update the roadmap item with new resources array and completion status
      await roadmapItemService.updateRoadmapItem(item.id, {
        resources: updatedResources,
        completed: newCompletionStatus,
      });

      // Update local state
      const updatedRoadmap = {
        ...roadmapData!,
        items: roadmapData!.items!.map((itm) =>
          itm.id === item.id
            ? {
                ...itm,
                resources: updatedResources,
                completed: newCompletionStatus,
              }
            : itm
        ),
      };
      setRoadmapData(updatedRoadmap);

      // Update cache
      updateRoadmapInCache(updatedRoadmap);
    } catch (err) {
      console.error("Error updating resource status:", err);
    } finally {
      setUpdatingResourceId(null);
    }
  };

  // Function to toggle step completion
  const toggleStepCompletion = async (stepIndex: number) => {
    if (!roadmapData || !roadmapData.items || !roadmapId) return;

    const sortedItems = [...(roadmapData.items || [])].sort(
      (a, b) => a.order - b.order
    );
    const item = sortedItems[stepIndex];
    if (!item || !item.id) return;

    const currentCompleted = item.completed === true;
    const newCompleted = !currentCompleted;

    setIsUpdatingStep(stepIndex);

    try {
      // If marking as completed, also mark all tasks, docs, and resources as completed
      let updatedTasks = item.tasks || [];
      let updatedDocs = item.documentation || [];
      let updatedResources = item.resources || [];

      if (newCompleted) {
        // Mark all as completed when roadmap item is checked
        updatedTasks = updatedTasks.map((t) => ({ ...t, completed: true }));
        updatedDocs = updatedDocs.map((d) => ({ ...d, completed: true }));
        updatedResources = updatedResources.map((r) => ({
          ...r,
          completed: true,
        }));
      } else {
        // When unmarking roadmap item, uncheck all tasks, docs, and resources
        // This removes them from the completed task list
        updatedTasks = updatedTasks.map((t) => ({ ...t, completed: false }));
        updatedDocs = updatedDocs.map((d) => ({ ...d, completed: false }));
        updatedResources = updatedResources.map((r) => ({
          ...r,
          completed: false,
        }));
      }

      // Update the step completion status in backend with all items
      await roadmapItemService.updateRoadmapItem(item.id, {
        completed: newCompleted,
        tasks: updatedTasks,
        documentation: updatedDocs,
        resources: updatedResources,
      });

      // Update local state to reflect the change
      const updatedRoadmap = {
        ...roadmapData!,
        items: roadmapData!.items!.map((itm) =>
          itm.id === item.id
            ? {
                ...itm,
                completed: newCompleted,
                tasks: updatedTasks,
                documentation: updatedDocs,
                resources: updatedResources,
              }
            : itm
        ),
      };
      setRoadmapData(updatedRoadmap);

      // Update cache
      updateRoadmapInCache(updatedRoadmap);
    } catch (err) {
      console.error("Error updating step status:", err);
      // On error, revert the optimistic update
      // The useMemo will handle the UI update based on backend data
    } finally {
      setIsUpdatingStep(null);
    }
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [isLoading, user, router]);

  if (isLoading || (isLoadingRoadmap && !roadmapData)) {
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

  if (roadmapError) {
    return (
      <div className={styles.page}>
        <div className={styles.mainContent}>
          <Header
            title="Error"
            user={user}
            breadcrumb={[{ label: "Courses", href: "/courses" }]}
          />
          <main className={styles.content}>
            <div style={{ padding: "2rem", textAlign: "center" }}>
              <p style={{ color: "#dc2626", marginBottom: "1rem" }}>
                {roadmapError}
              </p>
              <button
                onClick={() => router.push("/courses")}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "#3b82f6",
                  color: "#fff",
                  border: "none",
                  borderRadius: "0.5rem",
                  cursor: "pointer",
                }}
              >
                Back to Courses
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <Sidebar activeTab="courses" />

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <Header
          title={displayRoadmapData.title}
          user={user}
          breadcrumb={[
            { label: "Courses", href: "/courses" },
            { label: displayRoadmapData.title },
          ]}
        />

        {/* Congratulations Animation */}
        {showCongratsAnimation && (
          <div className={styles.congratsOverlay}>
            <div className={styles.congratsModal}>
              <div className={styles.congratsIcon}>🎉</div>
              <h2 className={styles.congratsTitle}>Congratulations!</h2>
              <p className={styles.congratsMessage}>
                You've completed the entire roadmap!
              </p>
              <button
                className={styles.congratsCloseButton}
                onClick={() => setShowCongratsAnimation(false)}
              >
                Awesome!
              </button>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className={styles.content}>
          <div className={styles.contentGrid}>
            {/* Left Column - Course Progress */}
            <div className={styles.leftColumn}>
              {/* Resources & Progress Overview */}
              <section className={styles.resourcesSection}>
                <div className={styles.overviewHeader}>
                  <h2 className={styles.overviewTitle}>
                    {displayRoadmapData.title || "Course Overview"}
                  </h2>
                  {displayRoadmapData.description && (
                    <p className={styles.overviewSubtitle}>
                      {displayRoadmapData.description}
                    </p>
                  )}
                </div>
                <h3 className={styles.sectionTitle}>Resources & Progress</h3>
                <div className={styles.resourcesContainer}>
                  {/* Main Progress Card */}

                  {/* Progress Breakdown Cards */}
                  <div className={styles.difficultyBreakdown}>
                    <div
                      className={`${styles.difficultyCard} ${styles.tasksCard}`}
                    >
                      <div className={styles.difficultyLabel}>Tasks</div>
                      <div className={styles.difficultyNumbers}>
                        {courseProgress.tasks.solved}/
                        {courseProgress.tasks.total}
                      </div>
                    </div>

                    <div
                      className={`${styles.difficultyCard} ${styles.resourcesCard}`}
                    >
                      <div className={styles.difficultyLabel}>Resources</div>
                      <div className={styles.difficultyNumbers}>
                        {courseProgress.resources.solved}/
                        {courseProgress.resources.total}
                      </div>
                    </div>
                  </div>

                  <div className={styles.mainProgressCard}>
                    <div className={styles.progressVisual}>
                      <div className={styles.circularProgress}>
                        <svg
                          className={styles.progressRing}
                          viewBox="0 0 280 280"
                        >
                          {/* Background semicircle */}
                          <path
                            d="M 28 140 A 112 112 0 0 1 252 140"
                            fill="none"
                            stroke="#9ca3af"
                            strokeWidth="20"
                            strokeLinecap="round"
                          />
                          {/* Resources progress (yellow) */}
                          {courseProgress.resources.total > 0 && (
                            <path
                              d="M 28 140 A 112 112 0 0 1 252 140"
                              fill="none"
                              stroke="#f59e0b"
                              strokeWidth="20"
                              strokeLinecap="round"
                              strokeDasharray={`${
                                (courseProgress.resources.solved /
                                  courseProgress.resources.total) *
                                351.86
                              } 351.86`}
                              strokeDashoffset="0"
                              className={styles.resourcesProgress}
                            />
                          )}
                          {/* Tasks progress (blue) */}
                          {courseProgress.tasks.total > 0 && (
                            <path
                              d="M 28 140 A 112 112 0 0 1 252 140"
                              fill="none"
                              stroke="#3b82f6"
                              strokeWidth="20"
                              strokeLinecap="round"
                              strokeDasharray={`${
                                (courseProgress.tasks.solved /
                                  courseProgress.tasks.total) *
                                351.86
                              } 351.86`}
                              strokeDashoffset={`${
                                courseProgress.resources.total > 0
                                  ? -(
                                      (courseProgress.resources.solved /
                                        courseProgress.resources.total) *
                                      351.86
                                    )
                                  : 0
                              }`}
                              className={styles.tasksProgress}
                            />
                          )}
                        </svg>

                        <div className={styles.progressCenter}>
                          <div className={styles.mainProgressNumber}>
                            {courseProgress.solved}
                          </div>
                          <div className={styles.mainProgressTotal}>
                            /{courseProgress.total}
                          </div>
                          <div className={styles.progressStatus}>
                            <span className={styles.solvedStatus}>
                              Completed
                            </span>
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
                  {displayRoadmapData.items.map(
                    (step: RoadmapStep, index: number) => {
                      const sortedItems = roadmapData?.items
                        ? [...roadmapData.items].sort(
                            (a, b) => a.order - b.order
                          )
                        : [];
                      const roadmapItem = sortedItems[index];
                      const itemId = roadmapItem?.id;
                      const isCompleted = roadmapItem?.completed === true;
                      const isUpdating = isUpdatingStep === index;

                      return (
                        <div
                          key={step.order}
                          className={`${styles.roadmapItem} ${
                            styles[step.status]
                          } ${
                            selectedRoadmapStep === index ? styles.selected : ""
                          }`}
                          onClick={(e) => {
                            // Don't trigger selection if clicking on the checkbox
                            if (
                              (e.target as HTMLElement).closest(".stepCheckbox")
                            )
                              return;
                            setSelectedRoadmapStep(
                              selectedRoadmapStep === index ? null : index
                            );
                          }}
                        >
                          <div className={styles.roadmapDot}></div>
                          <div className={styles.roadmapContent}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                justifyContent: "space-between",
                              }}
                            >
                              <div style={{ flex: 1 }}>
                                <span className={styles.roadmapTitle}>
                                  {step.title}
                                </span>
                                <span className={styles.roadmapDescription}>
                                  {step.description}
                                </span>
                              </div>
                              {itemId && (
                                <button
                                  className="stepCheckbox"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleStepCompletion(index);
                                  }}
                                  disabled={isUpdating}
                                  style={{
                                    background: isCompleted
                                      ? "#10b981"
                                      : "transparent",
                                    border: isCompleted
                                      ? "2px solid #10b981"
                                      : "2px solid #e5e7eb",
                                    borderRadius: "0.25rem",
                                    width: "1.5rem",
                                    height: "1.5rem",
                                    cursor: isUpdating
                                      ? "not-allowed"
                                      : "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                    transition: "all 0.2s ease",
                                    color: isCompleted ? "#fff" : "#6b7280",
                                    fontSize: "0.875rem",
                                  }}
                                  aria-label={
                                    isCompleted
                                      ? "Mark as incomplete"
                                      : "Mark as completed"
                                  }
                                >
                                  {isUpdating ? "⏳" : isCompleted ? "✓" : ""}
                                </button>
                              )}
                            </div>
                            <span className={styles.roadmapStatus}>
                              {step.status === "completed"
                                ? "Completed"
                                : step.status === "current"
                                ? "In Progress"
                                : "Upcoming"}
                            </span>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </section>
            </div>

            {/* Right Column - Current Learning Step */}
            <div className={styles.rightColumn}>
              <section className={styles.currentStepSection}>
                {currentStep ? (
                  <>
                    <div className={styles.stepHeader}>
                      <div className={styles.stepIcon}>{currentStep.icon}</div>
                      <div className={styles.stepInfo}>
                        <h3 className={styles.stepTitle}>
                          {currentStep.title}
                        </h3>
                        <p className={styles.stepDescription}>
                          {currentStep.description}
                        </p>
                        <div className={styles.stepProgress}>
                          <div className={styles.progressBar}>
                            <div
                              className={styles.progressFill}
                              style={{
                                width:
                                  currentStep.tasks.length > 0
                                    ? `${
                                        (currentStep.tasks.filter(
                                          (t) => t.completed === true
                                        ).length /
                                          currentStep.tasks.length) *
                                        100
                                      }%`
                                    : "0%",
                              }}
                            ></div>
                          </div>
                          <span className={styles.progressText}>
                            {currentStep.tasks.length > 0
                              ? `${
                                  currentStep.tasks.filter(
                                    (t) => t.completed === true
                                  ).length
                                } / ${currentStep.tasks.length} tasks`
                              : "No tasks yet"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={styles.stepContent}>
                      <div className={styles.tasksSection}>
                        <h4 className={styles.contentTitle}>
                          Tasks to Complete
                        </h4>
                        {currentStep.tasks.length > 0 ? (
                          <div className={styles.tasksList}>
                            {currentStep.tasks.map(
                              (
                                task: {
                                  title: string;
                                  description: string;
                                  completed?: boolean;
                                },
                                taskIndex: number
                              ) => {
                                const stepIndex =
                                  selectedRoadmapStep !== null
                                    ? selectedRoadmapStep
                                    : displayRoadmapData.items.findIndex(
                                        (item: RoadmapStep) =>
                                          item.status === "current"
                                      );
                                const taskId = `${
                                  roadmapData?.items?.find(
                                    (itm) => itm.order === currentStep.order
                                  )?.id || "unknown"
                                }-task-${taskIndex}`;
                                const isCompleted = task.completed === true;
                                const isUpdating = updatingTaskId === taskId;
                                const isCurrentStep =
                                  currentStep.status === "current";
                                const isCompletedStep =
                                  currentStep.status === "completed";
                                const canToggle =
                                  isCurrentStep || isCompletedStep;

                                return (
                                  <div
                                    key={taskIndex}
                                    className={`${styles.taskItem} ${
                                      isCompleted ? styles.taskCompleted : ""
                                    } ${!canToggle ? styles.taskDisabled : ""}`}
                                  >
                                    <button
                                      className={`${styles.taskCheckbox} ${
                                        !canToggle
                                          ? styles.taskCheckboxDisabled
                                          : ""
                                      }`}
                                      onClick={() =>
                                        canToggle &&
                                        toggleTaskCompletion(
                                          stepIndex,
                                          taskIndex
                                        )
                                      }
                                      disabled={!canToggle || isUpdating}
                                      aria-label={
                                        canToggle
                                          ? isCompleted
                                            ? "Mark as incomplete"
                                            : "Mark as complete"
                                          : "Task not available yet"
                                      }
                                    >
                                      {isUpdating
                                        ? "⏳"
                                        : isCompleted
                                        ? "✅"
                                        : canToggle
                                        ? "☐"
                                        : "🔒"}
                                    </button>
                                    <div className={styles.taskInfo}>
                                      <span
                                        className={`${styles.taskTitle} ${
                                          isCompleted
                                            ? styles.taskTitleCompleted
                                            : ""
                                        } ${
                                          !canToggle
                                            ? styles.taskTitleDisabled
                                            : ""
                                        }`}
                                      >
                                        {task.title}
                                      </span>
                                      <span
                                        className={`${styles.taskDescription} ${
                                          isCompleted
                                            ? styles.taskDescriptionCompleted
                                            : ""
                                        } ${
                                          !canToggle
                                            ? styles.taskDescriptionDisabled
                                            : ""
                                        }`}
                                      >
                                        {task.description}
                                      </span>
                                    </div>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        ) : (
                          <p
                            style={{
                              color: "#6b7280",
                              fontStyle: "italic",
                              padding: "1rem",
                            }}
                          >
                            No tasks available for this step yet.
                          </p>
                        )}
                      </div>

                      {currentStep.documentation &&
                        currentStep.documentation.length > 0 && (
                          <div
                            className={styles.tasksSection}
                            style={{ marginTop: "1.5rem" }}
                          >
                            <h4 className={styles.contentTitle}>
                              Documentation
                            </h4>
                            <div className={styles.tasksList}>
                              {currentStep.documentation.map(
                                (
                                  doc: {
                                    title: string;
                                    link: string;
                                    completed?: boolean;
                                  },
                                  docIndex: number
                                ) => {
                                  const stepIndex =
                                    selectedRoadmapStep !== null
                                      ? selectedRoadmapStep
                                      : displayRoadmapData.items.findIndex(
                                          (item: RoadmapStep) =>
                                            item.status === "current"
                                        );
                                  const docId = `${
                                    roadmapData?.items?.find(
                                      (itm) => itm.order === currentStep.order
                                    )?.id || "unknown"
                                  }-doc-${docIndex}`;
                                  const isCompleted = doc.completed === true;
                                  const isUpdating = updatingDocId === docId;
                                  const isCurrentStep =
                                    currentStep.status === "current";
                                  const isCompletedStep =
                                    currentStep.status === "completed";
                                  const canToggle =
                                    isCurrentStep || isCompletedStep;

                                  return (
                                    <div
                                      key={docIndex}
                                      className={`${styles.taskItem} ${
                                        isCompleted ? styles.taskCompleted : ""
                                      } ${
                                        !canToggle ? styles.taskDisabled : ""
                                      }`}
                                    >
                                      <button
                                        className={`${styles.taskCheckbox} ${
                                          !canToggle
                                            ? styles.taskCheckboxDisabled
                                            : ""
                                        }`}
                                        onClick={() =>
                                          canToggle &&
                                          toggleDocumentationCompletion(
                                            stepIndex,
                                            docIndex
                                          )
                                        }
                                        disabled={!canToggle || isUpdating}
                                        aria-label={
                                          canToggle
                                            ? isCompleted
                                              ? "Mark as incomplete"
                                              : "Mark as complete"
                                            : "Documentation not available yet"
                                        }
                                      >
                                        {isUpdating
                                          ? "⏳"
                                          : isCompleted
                                          ? "✅"
                                          : canToggle
                                          ? "☐"
                                          : "🔒"}
                                      </button>
                                      <div className={styles.taskInfo}>
                                        <span
                                          className={`${styles.taskTitle} ${
                                            isCompleted
                                              ? styles.taskTitleCompleted
                                              : ""
                                          } ${
                                            !canToggle
                                              ? styles.taskTitleDisabled
                                              : ""
                                          }`}
                                        >
                                          {doc.title}
                                        </span>
                                        <a
                                          href={doc.link}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className={styles.resourceLink}
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          Visit Documentation →
                                        </a>
                                      </div>
                                    </div>
                                  );
                                }
                              )}
                            </div>
                          </div>
                        )}

                      <div className={styles.resourcesSection}>
                        <h4 className={styles.contentTitle}>
                          Additional Resources
                        </h4>
                        {currentStep.resources.length > 0 ? (
                          <div className={styles.tasksList}>
                            {currentStep.resources.map(
                              (
                                resource: {
                                  title: string;
                                  link: string;
                                  completed?: boolean;
                                },
                                resourceIndex: number
                              ) => {
                                const stepIndex =
                                  selectedRoadmapStep !== null
                                    ? selectedRoadmapStep
                                    : displayRoadmapData.items.findIndex(
                                        (item: RoadmapStep) =>
                                          item.status === "current"
                                      );
                                const resourceId = `${
                                  roadmapData?.items?.find(
                                    (itm) => itm.order === currentStep.order
                                  )?.id || "unknown"
                                }-resource-${resourceIndex}`;
                                const isCompleted = resource.completed === true;
                                const isUpdating =
                                  updatingResourceId === resourceId;
                                const isCurrentStep =
                                  currentStep.status === "current";
                                const isCompletedStep =
                                  currentStep.status === "completed";
                                const canToggle =
                                  isCurrentStep || isCompletedStep;

                                return (
                                  <div
                                    key={resourceIndex}
                                    className={`${styles.taskItem} ${
                                      isCompleted ? styles.taskCompleted : ""
                                    } ${!canToggle ? styles.taskDisabled : ""}`}
                                  >
                                    <button
                                      className={`${styles.taskCheckbox} ${
                                        !canToggle
                                          ? styles.taskCheckboxDisabled
                                          : ""
                                      }`}
                                      onClick={() =>
                                        canToggle &&
                                        toggleResourceCompletion(
                                          stepIndex,
                                          resourceIndex
                                        )
                                      }
                                      disabled={!canToggle || isUpdating}
                                      aria-label={
                                        canToggle
                                          ? isCompleted
                                            ? "Mark as incomplete"
                                            : "Mark as complete"
                                          : "Resource not available yet"
                                      }
                                    >
                                      {isUpdating
                                        ? "⏳"
                                        : isCompleted
                                        ? "✅"
                                        : canToggle
                                        ? "☐"
                                        : "🔒"}
                                    </button>
                                    <div className={styles.taskInfo}>
                                      <span
                                        className={`${styles.taskTitle} ${
                                          isCompleted
                                            ? styles.taskTitleCompleted
                                            : ""
                                        } ${
                                          !canToggle
                                            ? styles.taskTitleDisabled
                                            : ""
                                        }`}
                                      >
                                        {resource.title}
                                      </span>
                                      <a
                                        href={resource.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.resourceLink}
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        Visit Resource →
                                      </a>
                                    </div>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        ) : (
                          <p
                            style={{
                              color: "#6b7280",
                              fontStyle: "italic",
                              padding: "1rem",
                            }}
                          >
                            No additional resources available for this step yet.
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      padding: "2rem",
                      textAlign: "center",
                      color: "#6b7280",
                    }}
                  >
                    <p>No roadmap steps available yet.</p>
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
