"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import styles from "./profile.module.css";

interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    bio: "",
    location: "",
    website: "",
    phone: "",
  });

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setFormData({
        username: parsedUser.username,
        email: parsedUser.email,
        firstName: "",
        lastName: "",
        bio: "Passionate learner exploring new technologies and skills.",
        location: "San Francisco, CA",
        website: "https://example.com",
        phone: "+1 (555) 123-4567",
      });
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/');
      return;
    }

    setIsLoading(false);
  }, [router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    // Here you would typically make an API call to update the user profile
    console.log('Saving profile data:', formData);
    setIsEditing(false);
    // Show success message
  };

  const handleCancel = () => {
    // Reset form data to original values
    if (user) {
      setFormData({
        username: user.username,
        email: user.email,
        firstName: "",
        lastName: "",
        bio: "Passionate learner exploring new technologies and skills.",
        location: "San Francisco, CA",
        website: "https://example.com",
        phone: "+1 (555) 123-4567",
      });
    }
    setIsEditing(false);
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
                <span className={styles.profileInitial}>{user.username.charAt(0).toUpperCase()}</span>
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
          <div className={styles.contentGrid}>
            {/* Left Column - Profile Info */}
            <div className={styles.leftColumn}>
              {/* Profile Header */}
              <section className={styles.profileHeader}>
                <div className={styles.profileImageSection}>
                  <div className={styles.profileImageContainer}>
                    <div className={styles.profileImage}>
                      <span className={styles.profileImageInitial}>{user.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <button className={styles.changePhotoButton}>Change Photo</button>
                  </div>
                  <div className={styles.profileBasicInfo}>
                    <h1 className={styles.profileName}>{user.username}</h1>
                    <p className={styles.profileEmail}>{user.email}</p>
                    <p className={styles.memberSince}>Member since {new Date(user.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className={styles.profileActions}>
                  <button 
                    className={styles.editButton}
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                  {isEditing && (
                    <button 
                      className={styles.saveButton}
                      onClick={handleSave}
                    >
                      Save Changes
                    </button>
                  )}
                </div>
              </section>

              {/* Personal Information */}
              <section className={styles.infoSection}>
                <h3 className={styles.sectionTitle}>Personal Information</h3>
                <div className={styles.formGrid}>
                  <div className={styles.inputGroup}>
                    <label htmlFor="firstName">First Name</label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={styles.input}
                    />
                  </div>
                  
                  <div className={styles.inputGroup}>
                    <label htmlFor="lastName">Last Name</label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={styles.input}
                    />
                  </div>
                  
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
                    />
                  </div>
                  
                  <div className={styles.inputGroup}>
                    <label htmlFor="phone">Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={styles.input}
                    />
                  </div>
                  
                  <div className={styles.inputGroup}>
                    <label htmlFor="location">Location</label>
                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={styles.input}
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
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="url"
                    value={formData.website}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.input}
                    placeholder="https://yourwebsite.com"
                  />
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
                      <span className={styles.statLabel}>Courses Completed</span>
                    </div>
                  </div>
                  
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>🏆</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>8</span>
                      <span className={styles.statLabel}>Certificates</span>
                    </div>
                  </div>
                  
                  <div className={styles.statCard}>
                    <div className={styles.statIcon}>⏱️</div>
                    <div className={styles.statContent}>
                      <span className={styles.statNumber}>156</span>
                      <span className={styles.statLabel}>Hours Learned</span>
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
                      <span className={styles.settingTitle}>Change Password</span>
                      <span className={styles.settingDescription}>Update your password</span>
                    </div>
                    <button className={styles.settingButton}>Change</button>
                  </div>
                  
                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🔔</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>Notifications</span>
                      <span className={styles.settingDescription}>Manage notifications</span>
                    </div>
                    <button className={styles.settingButton}>Settings</button>
                  </div>
                  
                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🌐</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>Language</span>
                      <span className={styles.settingDescription}>English (US)</span>
                    </div>
                    <button className={styles.settingButton}>Change</button>
                  </div>
                  
                  <div className={styles.settingItem}>
                    <div className={styles.settingIcon}>🌙</div>
                    <div className={styles.settingInfo}>
                      <span className={styles.settingTitle}>Theme</span>
                      <span className={styles.settingDescription}>Light mode</span>
                    </div>
                    <button className={styles.settingButton}>Change</button>
                  </div>
                </div>
              </section>

              {/* Privacy Settings */}
              <section className={styles.privacySection}>
                <h3 className={styles.sidebarTitle}>Privacy</h3>
                <div className={styles.privacyList}>
                  <div className={styles.privacyItem}>
                    <div className={styles.privacyInfo}>
                      <span className={styles.privacyTitle}>Profile Visibility</span>
                      <span className={styles.privacyDescription}>Who can see your profile</span>
                    </div>
                    <select className={styles.privacySelect}>
                      <option>Public</option>
                      <option>Friends</option>
                      <option>Private</option>
                    </select>
                  </div>
                  
                  <div className={styles.privacyItem}>
                    <div className={styles.privacyInfo}>
                      <span className={styles.privacyTitle}>Email Visibility</span>
                      <span className={styles.privacyDescription}>Who can see your email</span>
                    </div>
                    <select className={styles.privacySelect}>
                      <option>Private</option>
                      <option>Friends</option>
                      <option>Public</option>
                    </select>
                  </div>
                  
                  <div className={styles.privacyItem}>
                    <div className={styles.privacyInfo}>
                      <span className={styles.privacyTitle}>Activity Status</span>
                      <span className={styles.privacyDescription}>Show when you&apos;re online</span>
                    </div>
                    <label className={styles.toggleSwitch}>
                      <input type="checkbox" defaultChecked />
                      <span className={styles.toggleSlider}></span>
                    </label>
                  </div>
                </div>
              </section>

              {/* Danger Zone */}
              <section className={styles.dangerSection}>
                <h3 className={styles.sidebarTitle}>Danger Zone</h3>
                <div className={styles.dangerActions}>
                  <button className={styles.dangerButton}>
                    Deactivate Account
                  </button>
                  <button className={styles.dangerButton}>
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
