import axios from "axios";

// Load from .env (with fallback for local dev)
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://skill-founda-backend.onrender.com";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export interface User {
  id: string;
  username: string;
  email: string;
  profilePicture?: string;
  bio?: string;
  skills?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserData {
  username?: string;
  email?: string;
  profilePicture?: string;
  bio?: string;
  skills?: string[];
}

export interface ApiError {
  message: string;
  statusCode: number;
}

export const userService = {
  // Get current user profile
  async getCurrentUser(): Promise<User> {
    try {
      const response = await api.get("/user/get-me");
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to fetch user profile"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Update user profile
  async updateProfile(data: UpdateUserData): Promise<User> {
    try {
      const response = await api.patch("/user/update-me", data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to update profile"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Delete user account
  async deleteAccount(): Promise<void> {
    try {
      await api.delete("/user/delete-me");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to delete account"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Reset password
  async resetPassword(email: string): Promise<void> {
    try {
      await api.post("/auth/reset-password", { email });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to reset password"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Upload avatar
  async uploadAvatar(compressedImage: string): Promise<User> {
    try {
      const response = await api.patch("/user/update-me", {
        profilePicture: compressedImage,
      });

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to upload avatar"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Delete avatar
  async deleteAvatar(): Promise<User> {
    try {
      const response = await api.patch("/user/update-me", {
        profilePicture: null,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          error.response?.data?.message || "Failed to delete avatar"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },
};
