"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import { userService, User, UpdateUserData } from "../../services/api";
import { compressImage, validateImageFile, notify } from "../../utils";
import { useTheme } from "../../contexts/ThemeContext";
import styles from "./profile.module.css";

export default function Profile() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const hasFetched = useRef(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    bio: "",
    skills: [] as string[],
    skillsInput: "",
  });

  useEffect(() => {
    // Prevent multiple API calls
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchUserData = async () => {
      try {
        // Check if user is authenticated
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/");
          return;
        }
        console.log(token)

        // Try to fetch fresh user data from API
        const userData = await userService.getCurrentUser();
        setUser(userData);
        setFormData({
          username: userData.username,
          email: userData.email,
          bio: userData.bio || "",
          skills: userData.skills || [],
          skillsInput: "",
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
              skillsInput: "",
            });
          } catch (parseError) {
            console.error("Error parsing cached user:", parseError);
            notify.error("Failed to load profile data");
            router.push("/");
            return;
          }
        } else {
          // No cached data and API failed
          notify.error("Failed to load profile data");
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
    // Clear any existing notifications when user starts typing
    notify.clear();
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      skillsInput: value,
    }));
    // Clear any existing notifications when user starts typing
    notify.clear();
  };

  const handleSkillsKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      e.stopPropagation();
      const value = e.currentTarget.value;
      addSkill(value);
    }
  };

  const handleSkillsBlur = () => {
    const value = formData.skillsInput;
    addSkill(value);
  };

  const addSkill = (skill: string) => {
    const trimmedSkill = skill.trim();
    if (trimmedSkill && !formData.skills.includes(trimmedSkill)) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmedSkill],
        skillsInput: "",
      }));
    } else if (trimmedSkill && formData.skills.includes(trimmedSkill)) {
      // Clear input if skill already exists
      setFormData((prev) => ({
        ...prev,
        skillsInput: "",
      }));
    }
  };

  const handleSkillsContainerClick = () => {
    if (isEditing) {
      // Focus the input when container is clicked
      const input = document.getElementById("skills");
      if (input) {
        input.focus();
      }
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleAvatarChange = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    await uploadAvatar(file);
  };

  const uploadAvatar = async (file: File) => {
    // Validate file using utility function
    const validation = validateImageFile(file, 5 * 1024 * 1024);
    if (!validation.isValid) {
      notify.error(validation.error!);
      return;
    }

    setIsUploadingAvatar(true);

    try {
      // Compress image using utility function
      const compressionResult = await compressImage(file, {
        maxWidth: 300,
        maxHeight: 300,
        quality: 0.8,
        format: "image/jpeg",
      });

      console.log(
        `Image compressed: ${compressionResult.compressionRatio}% size reduction`
      );

      // Upload avatar using API service
      const result = await userService.uploadAvatar(compressionResult.dataUrl);

      // Update user state with new avatar
      setUser(result);

      // Update cached user data
      localStorage.setItem("user", JSON.stringify(result));

      notify.success("Avatar updated successfully! ✨");
    } catch (error) {
      console.error("Error uploading avatar:", error);
      notify.error(
        error instanceof Error ? error.message : "Failed to upload avatar"
      );
    } finally {
      setIsUploadingAvatar(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteAvatar = async () => {
    if (!user?.profilePicture) return;

    setIsUploadingAvatar(true);

    try {
      // Delete avatar using API service
      const result = await userService.deleteAvatar();

      // Update user state with updated user data
      setUser(result);

      // Update cached user data
      localStorage.setItem("user", JSON.stringify(result));

      notify.success("Avatar deleted successfully! 🗑️");
    } catch (error) {
      console.error("Error deleting avatar:", error);
      notify.error(
        error instanceof Error ? error.message : "Failed to delete avatar"
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);

    try {
      // Prepare update data
      const updateData: UpdateUserData = {
        username: formData.username,
        email: formData.email,
        bio: formData.bio,
        skills: formData.skills,
        profilePicture: user.profilePicture,
      };

      // Call API to update profile
      const updatedUser = await userService.updateProfile(updateData);

      // Update local state
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      notify.success("Profile updated successfully! 🎉");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      notify.error(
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
        skillsInput: "",
      });
    }
    setIsEditing(false);
  };

  const handleDeleteAccountClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteAccountConfirm = async () => {
    setIsDeletingAccount(true);
    try {
      await userService.deleteAccount();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/");
    } catch (error) {
      console.error("Error deleting account:", error);
      notify.error(
        error instanceof Error ? error.message : "Failed to delete account"
      );
      setIsDeletingAccount(false);
    }
  };

  const handleDeleteAccountCancel = () => {
    setIsDeleteModalOpen(false);
  };

  const handleResetPassword = async () => {
    if (!user?.email) {
      notify.error("Email address not found");
      return;
    }

    setIsResettingPassword(true);
    try {
      await userService.resetPassword(user.email);
      notify.success("Password reset email sent! Check your inbox. 📧", {
        duration: 5000,
      });
    } catch (error) {
      console.error("Error resetting password:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to send reset email. Please try again.";
      notify.error(errorMessage);
    } finally {
      setIsResettingPassword(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <Sidebar
        activeTab="profile"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Header */}
        <header className={styles.header}>
          <button
            className={styles.mobileMenuButton}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <div className={styles.headerLeft}>
            <h2 className={styles.pageTitle}>Profile Settings</h2>
          </div>

          <div className={styles.headerRight}>
            <div className={styles.userProfile}>
              <div className={styles.profilePicture}>
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.username}
                    className={styles.profileImageHeader}
                  />
                ) : (
                  <span className={styles.profileInitial}>
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                )}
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
          {/* Hidden file input for avatar upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          <div className={styles.contentGrid}>
            {/* Left Column - Profile Info */}
            <div className={styles.leftColumn}>
              {/* Profile Header */}
              <section className={styles.profileHeader}>
                <div className={styles.profileHeaderContent}>
                  <div className={styles.profileImageSection}>
                    <div className={styles.profileImageContainer}>
                      <div 
                        className={`${styles.profileImage} ${isUploadingAvatar ? styles.profileImageDisabled : ''}`}
                        onClick={!isUploadingAvatar ? handleAvatarChange : undefined}
                        title={isUploadingAvatar ? "Uploading..." : "Click to upload avatar"}
                      >
                        {isUploadingAvatar ? (
                          <div className={styles.uploadingSpinner}>
                            <div className={styles.spinner}></div>
                          </div>
                        ) : user.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt={user.username}
                            className={styles.profileImageLarge}
                          />
                        ) : (
                          <span className={styles.profileImageInitial}>
                            {user.username.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className={styles.avatarActions}>
                        <button
                          className={styles.changePhotoButton}
                          onClick={handleAvatarChange}
                          disabled={isUploadingAvatar}
                          title={isUploadingAvatar ? "Uploading avatar..." : "Upload new avatar"}
                        >
                          <span className={styles.buttonIcon}>📷</span>
                          {isUploadingAvatar ? "Uploading..." : "Upload"}
                        </button>
                        {user.profilePicture && (
                          <button
                            className={styles.deletePhotoButton}
                            onClick={handleDeleteAvatar}
                            disabled={isUploadingAvatar}
                            title={isUploadingAvatar ? "Please wait..." : "Delete avatar"}
                          >
                            <span className={styles.buttonIcon}>🗑️</span>
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className={styles.profileInfoSection}>
                    <div className={styles.profileBasicInfo}>
                      <h1 className={styles.profileName}>{user.username}</h1>
                      <div className={styles.profileMeta}>
                        <span className={styles.profileEmail}>
                          <span className={styles.metaIcon}>✉️</span>
                          {user.email}
                        </span>
                        <span className={styles.memberSince}>
                          <span className={styles.metaIcon}>📅</span>
                          Member since {new Date(user.createdAt).toLocaleDateString()}
                        </span>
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
                          {isSaving ? (
                            <>
                              <span className={styles.buttonSpinner}></span>
                              Saving...
                            </>
                          ) : (
                            "Save Changes"
                          )}
                        </button>
                      )}
                    </div>
                  </div>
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

                <div
                  className={`${styles.inputGroup} ${styles.skillsInputGroup}`}
                >
                  <label htmlFor="skills">Skills</label>
                  <div
                    className={`${styles.skillsContainer} ${
                      !isEditing ? styles.skillsContainerDisabled : ""
                    }`}
                    onClick={handleSkillsContainerClick}
                  >
                    {formData.skills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className={styles.skillTag}
                      >
                        {skill}
                        {isEditing && (
                          <button
                            type="button"
                            className={styles.removeSkillButton}
                            onClick={() => removeSkill(skill)}
                            aria-label={`Remove ${skill} skill`}
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                    <input
                      id="skills"
                      name="skillsInput"
                      type="text"
                      value={formData.skillsInput}
                      onChange={handleSkillsChange}
                      onKeyDown={handleSkillsKeyDown}
                      onBlur={handleSkillsBlur}
                      disabled={!isEditing}
                      className={styles.skillsInput}
                      placeholder={
                        isEditing
                          ? "Type a skill and press Enter or comma"
                          : "Click Edit Profile to add skills"
                      }
                    />
                  </div>
                  <small className={styles.inputHint}>
                    {isEditing
                      ? "Type a skill and press Enter or comma to add it"
                      : 'Click "Edit Profile" to add or remove skills'}
                  </small>
                </div>
              </section>
            </div>

            {/* Right Column - Stats & Settings */}
            <div className={styles.rightColumn}>
           

              {/* Account Settings */}
              <section className={styles.settingsSection}>
                <h3 className={styles.sidebarTitle}>Account Settings</h3>
                <div className={styles.settingsList}>
                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🔒</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>
                        Reset Password
                      </span>
                      <span className={styles.settingDescription}>
                        Send password reset email
                      </span>
                    </div>
                    <button 
                      className={styles.settingButton}
                      onClick={handleResetPassword}
                      disabled={isResettingPassword}
                    >
                      {isResettingPassword ? "Sending..." : "Reset"}
                    </button>
                  </div>

                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🌙</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>Theme</span>
                      <span className={styles.settingDescription}>
                        {theme === "light" ? "Light mode" : "Dark mode"}
                      </span>
                    </div>
                    <button 
                      className={styles.settingButton}
                      onClick={toggleTheme}
                    >
                      {theme === "light" ? "Dark" : "Light"}
                    </button>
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
                    onClick={handleDeleteAccountClick}
                  >
                    Delete Account
                  </button>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div className={styles.modalOverlay} onClick={handleDeleteAccountCancel}>
          <div className={styles.deleteModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Delete Account</h3>
              <button
                className={styles.modalCloseButton}
                onClick={handleDeleteAccountCancel}
                disabled={isDeletingAccount}
              >
                ×
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.deleteWarning}>
                <div className={styles.warningIcon}>⚠️</div>
                <p className={styles.warningText}>
                  Are you sure you want to delete your account? This action cannot be undone.
                  All your data, courses, and progress will be permanently deleted.
                </p>
              </div>
              <div className={styles.modalActions}>
                <button
                  className={styles.cancelButton}
                  onClick={handleDeleteAccountCancel}
                  disabled={isDeletingAccount}
                >
                  Cancel
                </button>
                <button
                  className={styles.confirmDeleteButton}
                  onClick={handleDeleteAccountConfirm}
                  disabled={isDeletingAccount}
                >
                  {isDeletingAccount ? (
                    <>
                      <span className={styles.buttonSpinner}></span>
                      Deleting...
                    </>
                  ) : (
                    "Delete Account"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
