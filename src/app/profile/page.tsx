"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import { userService, User, UpdateUserData } from "../../services/api";
import styles from "./profile.module.css";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    bio: "",
    skills: [] as string[],
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Check if user is authenticated
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/");
          return;
        }

        // Try to fetch fresh user data from API
        const userData = await userService.getCurrentUser();
        setUser(userData);
        setFormData({
          username: userData.username,
          email: userData.email,
          bio: userData.bio || "",
          skills: userData.skills || [],
        });
        // Update cached data with fresh data
        localStorage.setItem("user", JSON.stringify(userData));
      } catch (error) {
        console.error("Error fetching user data:", error);

        // If API call fails, try to use cached data
        const cachedUser = localStorage.getItem("user");
        if (cachedUser) {
          try {
            const parsedUser = JSON.parse(cachedUser);
            setUser(parsedUser);
            setFormData({
              username: parsedUser.username,
              email: parsedUser.email,
              bio: parsedUser.bio || "",
              skills: parsedUser.skills || [],
            });
            // Show warning that data might be outdated
            setError("Unable to connect to server. Showing cached data.");
          } catch (parseError) {
            console.error("Error parsing cached user:", parseError);
            setError("Failed to load profile data");
            router.push("/");
            return;
          }
        } else {
          // No cached data and API failed
          setError("Failed to load profile data");
          router.push("/");
          return;
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [router]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const skillsArray = value
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill);
    setFormData((prev) => ({
      ...prev,
      skills: skillsArray,
    }));
    if (error) setError(null);
  };

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Prepare update data
      const updateData: UpdateUserData = {
        username: formData.username,
        email: formData.email,
        bio: formData.bio,
        skills: formData.skills,
      };

      // Call API to update profile
      const updatedUser = await userService.updateProfile(updateData);

      // Update local state
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setSuccess("Profile updated successfully!");
      setIsEditing(false);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
      setError(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original values
    if (user) {
      setFormData({
        username: user.username,
        email: user.email,
        bio: user.bio || "",
        skills: user.skills || [],
      });
    }
    setIsEditing(false);
    setError(null);
    setSuccess(null);
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        "Are you sure you want to delete your account? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await userService.deleteAccount();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/");
    } catch (error) {
      console.error("Error deleting account:", error);
      setError(
        error instanceof Error ? error.message : "Failed to delete account"
      );
    }
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;

    try {
      await userService.resetPassword(user.email);
      setSuccess("Password reset email sent! Check your inbox.");
      setTimeout(() => setSuccess(null), 5000);
    } catch (error) {
      console.error("Error resetting password:", error);
      setError(
        error instanceof Error ? error.message : "Failed to send reset email"
      );
    }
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
      <Sidebar activeTab="profile" />

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <h2 className={styles.pageTitle}>Profile Settings</h2>
          </div>

          <div className={styles.headerRight}>
            <div className={styles.userProfile}>
              <div className={styles.profilePicture}>
                <span className={styles.profileInitial}>
                  {user.username.charAt(0).toUpperCase()}
                </span>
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
          {/* Error and Success Messages */}
          {error && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠️</span>
              {error}
            </div>
          )}
          {success && (
            <div className={styles.successMessage}>
              <span className={styles.successIcon}>✅</span>
              {success}
            </div>
          )}

          <div className={styles.contentGrid}>
            {/* Left Column - Profile Info */}
            <div className={styles.leftColumn}>
              {/* Profile Header */}
              <section className={styles.profileHeader}>
                <div className={styles.profileImageSection}>
                  <div className={styles.profileImageContainer}>
                    <div className={styles.profileImage}>
                      <span className={styles.profileImageInitial}>
                        {user.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <button className={styles.changePhotoButton}>
                      Change Photo
                    </button>
                  </div>
                  <div className={styles.profileBasicInfo}>
                    <h1 className={styles.profileName}>{user.username}</h1>
                    <p className={styles.profileEmail}>{user.email}</p>
                    <p className={styles.memberSince}>
                      Member since{" "}
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className={styles.profileActions}>
                  <button
                    className={styles.editButton}
                    onClick={() =>
                      isEditing ? handleCancel() : setIsEditing(true)
                    }
                    disabled={isSaving}
                  >
                    {isEditing ? "Cancel" : "Edit Profile"}
                  </button>
                  {isEditing && (
                    <button
                      className={styles.saveButton}
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  )}
                </div>
              </section>

              {/* Personal Information */}
              <section className={styles.infoSection}>
                <h3 className={styles.sectionTitle}>Personal Information</h3>
                <div className={styles.formGrid}>
                  <div className={styles.inputGroup}>
                    <label htmlFor="username">Username</label>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      value={formData.username}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={styles.input}
                      required
                    />
                  </div>

                  <div className={styles.inputGroup}>
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={styles.input}
                      required
                    />
                  </div>
                </div>
              </section>

              {/* Bio Section */}
              <section className={styles.infoSection}>
                <h3 className={styles.sectionTitle}>About</h3>
                <div className={styles.inputGroup}>
                  <label htmlFor="bio">Bio</label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.textarea}
                    rows={4}
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="skills">Skills (comma-separated)</label>
                  <input
                    id="skills"
                    name="skills"
                    type="text"
                    value={formData.skills.join(", ")}
                    onChange={handleSkillsChange}
                    disabled={!isEditing}
                    className={styles.input}
                    placeholder="JavaScript, React, Node.js, TypeScript"
                  />
                  <small className={styles.inputHint}>
                    Enter your skills separated by commas
                  </small>
                </div>
              </section>
            </div>

            {/* Right Column - Stats & Settings */}
            <div className={styles.rightColumn}>
              {/* Learning Stats */}
              <section className={styles.statsSection}>
                <h3 className={styles.sidebarTitle}>Learning Statistics</h3>
                <div className={styles.statsGrid}>
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>📚</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>18</span>
                      <span className={styles.statLabel}>Courses Enrolled</span>
                    </div>
                  </div>

                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>✅</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>12</span>
                      <span className={styles.statLabel}>
                        Courses Completed
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Account Settings */}
              <section className={styles.settingsSection}>
                <h3 className={styles.sidebarTitle}>Account Settings</h3>
                <div className={styles.settingsList}>
                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🔒</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>
                        Change Password
                      </span>
                      <span className={styles.settingDescription}>
                        Update your password
                      </span>
                    </div>
                    <button className={styles.settingButton}>Change</button>
                  </div>

                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🌐</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>Language</span>
                      <span className={styles.settingDescription}>
                        English (US)
                      </span>
                    </div>
                    <button className={styles.settingButton}>Change</button>
                  </div>

                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🌙</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>Theme</span>
                      <span className={styles.settingDescription}>
                        Light mode
                      </span>
                    </div>
                    <button className={styles.settingButton}>Change</button>
                  </div>
                </div>
              </section>

              {/* Privacy Settings */}

              {/* Danger Zone */}
              <section className={styles.dangerSection}>
                <h3 className={styles.sidebarTitle}>Danger Zone</h3>
                <div className={styles.dangerActions}>
                  <button
                    className={styles.dangerButton}
                    onClick={handleDeleteAccount}
                  >
                    Delete Account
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
