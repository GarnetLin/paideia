"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import styles from "./course.module.css";
import { useAuth } from "../../hooks/useAuth";
import { roadmapService, GeneratedRoadmap } from "../../services/api";


interface CourseProgress {
  solved: number;
  total: number;
  documentation: { solved: number; total: number };
  resources: { solved: number; total: number };
}

interface RoadmapStep {
  title: string;
  description: string;
  order: number;
  status: 'completed' | 'current' | 'upcoming';
  icon: string;
  tasks: Array<{ title: string; description: string }>;
  documentation: Array<{ title: string; link: string }>;
  resources: Array<{ title: string; link: string }>;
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
  const roadmapId = searchParams.get('roadmapId');

  const [courseProgress] = useState<CourseProgress>({
    solved: 150,
    total: 335,
    documentation: { solved: 60, total: 135 },
    resources: { solved: 90, total: 200 }
  });

  const [selectedRoadmapStep, setSelectedRoadmapStep] = useState<number | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [roadmapData, setRoadmapData] = useState<GeneratedRoadmap | null>(null);
  const [isLoadingRoadmap, setIsLoadingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  // Fetch roadmap data from backend using getRoadmapById (includes items)
  useEffect(() => {
    const fetchRoadmapData = async () => {
      if (!roadmapId || !user || isLoading) {
        return;
      }

      setIsLoadingRoadmap(true);
      setRoadmapError(null);

      try {
        // Fetch roadmap by ID - this endpoint should return roadmap with items included
        const roadmap = await roadmapService.getRoadmapById(parseInt(roadmapId));
        console.log("Fetched roadmap with items:", roadmap);
        setRoadmapData(roadmap);
      } catch (err) {
        console.error("Error fetching roadmap data:", err);
        setRoadmapError(err instanceof Error ? err.message : "Failed to load roadmap");
      } finally {
        setIsLoadingRoadmap(false);
      }
    };

    fetchRoadmapData();
  }, [roadmapId, user, isLoading]);

  // Fallback data for when no roadmap ID is provided
  const fallbackRoadmapData: TransformedRoadmapData = {
    title: "React Development Roadmap",
    description: "A comprehensive learning path for mastering React Development, focusing on building dynamic web applications with hands-on tasks, relevant documentation, and useful resources.",
    items: [
      {
        title: "Introduction to React",
        description: "Learn the basics of React, including components, JSX, and props.",
        order: 1,
        status: 'completed',
        icon: '⚛️',
        tasks: [
          {
            title: "Set up a React environment",
            description: "Install Node.js and create a new React app using Create React App."
          },
          {
            title: "Create your first component",
            description: "Build a simple functional component that displays a welcome message."
          }
        ],
        documentation: [
          {
            title: "React Official Documentation",
            link: "https://reactjs.org/docs/getting-started.html"
          }
        ],
        resources: [
          {
            title: "FreeCodeCamp React Course",
            link: "https://www.freecodecamp.org/learn/front-end-libraries/react/"
          }
        ]
      },
      {
        title: "State and Lifecycle",
        description: "Understand state management and component lifecycle methods in React.",
        order: 2,
        status: 'completed',
        icon: '🔄',
        tasks: [
          {
            title: "Implement state in a component",
            description: "Create a component that uses state to manage user input."
          },
          {
            title: "Use lifecycle methods",
            description: "Implement componentDidMount to fetch data when the component mounts."
          }
        ],
        documentation: [
          {
            title: "State and Lifecycle",
            link: "https://reactjs.org/docs/state-and-lifecycle.html"
          }
        ],
        resources: [
          {
            title: "React State Management Guide",
            link: "https://reactjs.org/docs/hooks-state.html"
          }
        ]
      },
      {
        title: "Handling Events",
        description: "Learn how to handle events in React components.",
        order: 3,
        status: 'current',
        icon: '🎯',
        tasks: [
          {
            title: "Create event handlers",
            description: "Implement button click handlers that update component state."
          },
          {
            title: "Form handling",
            description: "Build a form with controlled components and handle form submissions."
          }
        ],
        documentation: [
          {
            title: "Handling Events",
            link: "https://reactjs.org/docs/handling-events.html"
          }
        ],
        resources: [
          {
            title: "React Forms Tutorial",
            link: "https://reactjs.org/docs/forms.html"
          }
        ]
      },
      {
        title: "Styling in React",
        description: "Explore various methods for styling React components.",
        order: 4,
        status: 'upcoming',
        icon: '🎨',
        tasks: [
          {
            title: "Style components with CSS",
            description: "Apply CSS styles to your React components."
          },
          {
            title: "Use styled-components",
            description: "Integrate styled-components into your project for dynamic styling."
          }
        ],
        documentation: [
          {
            title: "CSS in React",
            link: "https://reactjs.org/docs/faq-styling.html"
          }
        ],
        resources: [
          {
            title: "Styled-Components Documentation",
            link: "https://styled-components.com/docs"
          }
        ]
      },
      {
        title: "Routing with React Router",
        description: "Implement client-side routing using React Router.",
        order: 5,
        status: 'upcoming',
        icon: '🛣️',
        tasks: [
          {
            title: "Set up React Router",
            description: "Install React Router and set up basic routes."
          },
          {
            title: "Create nested routes",
            description: "Implement nested routes for a multi-page application."
          }
        ],
        documentation: [
          {
            title: "React Router Documentation",
            link: "https://reactrouter.com/docs/en/v6/getting-started/overview"
          }
        ],
        resources: [
          {
            title: "React Router Tutorial",
            link: "https://reactrouter.com/en/main/start/overview"
          }
        ]
      },
      {
        title: "State Management with Redux",
        description: "Learn about state management using Redux in React applications.",
        order: 6,
        status: 'upcoming',
        icon: '🏪',
        tasks: [
          {
            title: "Set up Redux in your app",
            description: "Integrate Redux into your React application."
          },
          {
            title: "Create actions and reducers",
            description: "Build actions and reducers to manage application state."
          }
        ],
        documentation: [
          {
            title: "Redux Documentation",
            link: "https://redux.js.org/introduction/getting-started"
          }
        ],
        resources: [
          {
            title: "Redux Essentials Tutorial",
            link: "https://redux.js.org/tutorials/essentials/part-1-overview-concepts"
          }
        ]
      },
      {
        title: "Building and Deploying React Applications",
        description: "Learn how to build and deploy React applications for production.",
        order: 7,
        status: 'upcoming',
        icon: '🚀',
        tasks: [
          {
            title: "Build your application",
            description: "Use npm to build your React application for production."
          },
          {
            title: "Deploy to a hosting service",
            description: "Deploy your application to services like Vercel or Netlify."
          }
        ],
        documentation: [
          {
            title: "Deployment Documentation",
            link: "https://create-react-app.dev/docs/deployment/"
          }
        ],
        resources: [
          {
            title: "Deploying a React App",
            link: "https://www.digitalocean.com/community/tutorials/how-to-deploy-a-react-application-to-netlify"
          }
        ]
      },
      {
        title: "Advanced Topics in React",
        description: "Explore advanced React concepts such as hooks, context API, and performance optimization.",
        order: 8,
        status: 'upcoming',
        icon: '⚡',
        tasks: [
          {
            title: "Implement custom hooks",
            description: "Create and use custom hooks for stateful logic."
          },
          {
            title: "Use Context API",
            description: "Manage global state using the Context API."
          }
        ],
        documentation: [
          {
            title: "Hooks Documentation",
            link: "https://reactjs.org/docs/hooks-intro.html"
          }
        ],
        resources: [
          {
            title: "React Performance Optimization",
            link: "https://reactjs.org/docs/optimizing-performance.html"
          }
        ]
      }
    ]
  };

  // Transform backend data to UI format
  // Get items from roadmapData (which should include items in the response from getRoadmapById)
  const roadmapItems = roadmapData?.items || [];
  const transformedRoadmapData: TransformedRoadmapData | null = roadmapData ? {
    title: roadmapData.title || "Untitled Roadmap",
    description: roadmapData.description || "",
    items: roadmapItems
      .sort((a, b) => a.order - b.order)
      .map((item, index): RoadmapStep => ({
        title: item.title,
        description: item.description,
        order: item.order,
        status: index === 0 ? 'current' as const : 'upcoming' as const,
        icon: index === 0 ? '⚛️' : index === 1 ? '🔄' : index === 2 ? '🎯' : '📚',
        tasks: item.tasks || [], // Use tasks from backend if available
        documentation: item.documentation || [], // Use documentation from backend if available
        resources: item.resources || [] // Use resources from backend if available
      }))
  } : null;

  // Use transformed data if available, otherwise fallback only if no roadmapId
  const displayRoadmapData: TransformedRoadmapData = transformedRoadmapData || (roadmapId ? {
    title: "Loading...",
    description: "Loading roadmap data...",
    items: []
  } : fallbackRoadmapData);

  // Get current step safely
  const currentStep: RoadmapStep | undefined = displayRoadmapData.items.length > 0
    ? (selectedRoadmapStep !== null && displayRoadmapData.items[selectedRoadmapStep]
      ? displayRoadmapData.items[selectedRoadmapStep]
      : displayRoadmapData.items.find(item => item.status === 'current') || displayRoadmapData.items[0])
    : undefined;

  // Function to toggle task completion
  const toggleTaskCompletion = (stepIndex: number, taskIndex: number) => {
    const taskId = `${stepIndex}-${taskIndex}`;
    setCompletedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/');
    }
  }, [isLoading, user, router]);


  if (isLoading || isLoadingRoadmap) {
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
            breadcrumb={[
              { label: "Courses", href: "/courses" }
            ]}
          />
          <main className={styles.content}>
            <div style={{ padding: "2rem", textAlign: "center" }}>
              <p style={{ color: "#dc2626", marginBottom: "1rem" }}>{roadmapError}</p>
              <button 
                onClick={() => router.push('/courses')}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "#3b82f6",
                  color: "#fff",
                  border: "none",
                  borderRadius: "0.5rem",
                  cursor: "pointer"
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
            { label: displayRoadmapData.title }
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
                  {displayRoadmapData.items.map((step: RoadmapStep, index: number) => (
                    <div 
                      key={step.order}
                      className={`${styles.roadmapItem} ${styles[step.status]} ${selectedRoadmapStep === index ? styles.selected : ''}`}
                      onClick={() => setSelectedRoadmapStep(selectedRoadmapStep === index ? null : index)}
                    >
                      <div className={styles.roadmapDot}></div>
                      <div className={styles.roadmapContent}>
                        <span className={styles.roadmapTitle}>{step.title}</span>
                        <span className={styles.roadmapDescription}>{step.description}</span>
                        <span className={styles.roadmapStatus}>
                          {step.status === 'completed' ? 'Completed' : 
                           step.status === 'current' ? 'In Progress' : 'Upcoming'}
                        </span>
                      </div>
                    </div>
                  ))}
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
                        <h3 className={styles.stepTitle}>{currentStep.title}</h3>
                        <p className={styles.stepDescription}>{currentStep.description}</p>
                        <div className={styles.stepProgress}>
                          <div className={styles.progressBar}>
                            <div 
                              className={styles.progressFill}
                              style={{ width: currentStep.tasks.length > 0 ? `${(completedTasks.size / currentStep.tasks.length) * 100}%` : '0%' }}
                            ></div>
                          </div>
                          <span className={styles.progressText}>
                            {currentStep.tasks.length > 0 ? `${completedTasks.size} / ${currentStep.tasks.length} tasks` : 'No tasks yet'}
                          </span>
                        </div>
                      </div>
                    </div>
                  
                    <div className={styles.stepContent}>
                      <div className={styles.tasksSection}>
                        <h4 className={styles.contentTitle}>Tasks to Complete</h4>
                        {currentStep.tasks.length > 0 ? (
                          <div className={styles.tasksList}>
                            {currentStep.tasks.map((task: { title: string; description: string }, taskIndex: number) => {
                        const stepIndex = selectedRoadmapStep !== null ? selectedRoadmapStep : displayRoadmapData.items.findIndex((item: RoadmapStep) => item.status === 'current');
                              const taskId = `${stepIndex}-${taskIndex}`;
                              const isCompleted = completedTasks.has(taskId);
                              const isCurrentStep = currentStep.status === 'current';
                              const isCompletedStep = currentStep.status === 'completed';
                              const canToggle = isCurrentStep || isCompletedStep;
                              
                              return (
                                <div key={taskIndex} className={`${styles.taskItem} ${isCompleted ? styles.taskCompleted : ''} ${!canToggle ? styles.taskDisabled : ''}`}>
                                  <button 
                                    className={`${styles.taskCheckbox} ${!canToggle ? styles.taskCheckboxDisabled : ''}`}
                                    onClick={() => canToggle && toggleTaskCompletion(stepIndex, taskIndex)}
                              disabled={!canToggle}
                              aria-label={canToggle ? (isCompleted ? 'Mark as incomplete' : 'Mark as complete') : 'Task not available yet'}
                            >
                              {isCompleted ? '✅' : (canToggle ? '⏳' : '🔒')}
                            </button>
                            <div className={styles.taskInfo}>
                              <span className={`${styles.taskTitle} ${isCompleted ? styles.taskTitleCompleted : ''} ${!canToggle ? styles.taskTitleDisabled : ''}`}>
                                {task.title}
                              </span>
                              <span className={`${styles.taskDescription} ${isCompleted ? styles.taskDescriptionCompleted : ''} ${!canToggle ? styles.taskDescriptionDisabled : ''}`}>
                                {task.description}
                              </span>
                            </div>
                          </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p style={{ color: '#6b7280', fontStyle: 'italic', padding: '1rem' }}>No tasks available for this step yet.</p>
                        )}
                      </div>
                      
                      <div className={styles.documentationSection}>
                        <h4 className={styles.contentTitle}>Documentation</h4>
                        {currentStep.documentation.length > 0 ? (
                          <div className={styles.docList}>
                            {currentStep.documentation.map((doc: { title: string; link: string }, index: number) => (
                        <div key={index} className={styles.docItem}>
                    <div className={styles.docIcon}>📖</div>
                    <div className={styles.docInfo}>
                            <span className={styles.docTitle}>{doc.title}</span>
                            <a href={doc.link} target="_blank" rel="noopener noreferrer" className={styles.docLink}>
                              View Documentation →
                            </a>
                  </div>
                        </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ color: '#6b7280', fontStyle: 'italic', padding: '1rem' }}>No documentation available for this step yet.</p>
                        )}
                      </div>
                      
                      <div className={styles.resourcesSection}>
                        <h4 className={styles.contentTitle}>Additional Resources</h4>
                        {currentStep.resources.length > 0 ? (
                          <div className={styles.resourcesList}>
                            {currentStep.resources.map((resource: { title: string; link: string }, index: number) => (
                        <div key={index} className={styles.resourceItem}>
                          <div className={styles.resourceIcon}>🔗</div>
                          <div className={styles.resourceInfo}>
                            <span className={styles.resourceTitle}>{resource.title}</span>
                            <a href={resource.link} target="_blank" rel="noopener noreferrer" className={styles.resourceLink}>
                              Visit Resource →
                            </a>
                    </div>
                  </div>
                            ))}
                          </div>
                        ) : (
                          <p style={{ color: '#6b7280', fontStyle: 'italic', padding: '1rem' }}>No additional resources available for this step yet.</p>
                        )}
                      </div>
                 
                    </div>
                  </>
                ) : (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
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
