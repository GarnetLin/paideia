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

export interface RoadmapItem {
  id?: number;
  title: string;
  description: string;
  order: number;
  completed?: boolean;
}

export interface RoadmapItemWithContent extends RoadmapItem {
  tasks?: Array<{ title: string; description: string; completed?: boolean }>;
  documentation?: Array<{ title: string; link: string; completed?: boolean }>;
  resources?: Array<{ title: string; link: string; completed?: boolean }>;
}

export interface UpdateRoadmapItemData {
  title?: string;
  description?: string;
  order?: number;
  completed?: boolean;
  tasks?: Array<{ title: string; description: string; completed?: boolean }>;
  documentation?: Array<{ title: string; link: string; completed?: boolean }>;
  resources?: Array<{ title: string; link: string; completed?: boolean }>;
}

export interface GeneratedRoadmap {
  id?: number;
  title?: string;
  description?: string;
  userId?: string;
  items?: RoadmapItemWithContent[];
  createdAt?: string;
  updatedAt?: string;
}

export const aiService = {
  // Generate roadmap with AI
  async generateRoadmap(topic: string): Promise<GeneratedRoadmap> {
    try {
      const response = await api.post<GeneratedRoadmap>("/ai/generate-roadmap", {
        topic,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to generate roadmap"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },
};

export interface CreateRoadmapData {
  title: string;
  description: string;
}

export const roadmapService = {
  // Create roadmap
  async createRoadmap(data: CreateRoadmapData): Promise<GeneratedRoadmap> {
    try {
      const response = await api.post<GeneratedRoadmap>("/roadmap/create", {
        title: data.title,
        description: data.description,
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to create roadmap"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Get roadmap by ID
  async getRoadmapById(id: number): Promise<GeneratedRoadmap> {
    try {
      const response = await api.get<GeneratedRoadmap>(`/roadmap/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to fetch roadmap"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Get all user roadmaps
  async getMyRoadmaps(): Promise<GeneratedRoadmap[]> {
    try {
      const response = await api.get<GeneratedRoadmap[]>("/roadmap/my");
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to fetch roadmaps"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },
};

export const roadmapItemService = {
  // Create a new roadmap item
  async createRoadmapItem(roadmapId: number, data: { 
    title: string; 
    description: string; 
    order: number;
    tasks?: Array<{ title: string; description: string }>;
    documentation?: Array<{ title: string; link: string }>;
    resources?: Array<{ title: string; link: string }>;
  }): Promise<RoadmapItem> {
    try {
      const response = await api.post<RoadmapItem>(`/roadmap/${roadmapId}/items`, {
        title: data.title,
        description: data.description,
        order: data.order,
        tasks: data.tasks || [],
        documentation: data.documentation || [],
        resources: data.resources || [],
      });
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to create roadmap item"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Get all roadmap items for a roadmap
  async getRoadmapItems(roadmapId: number): Promise<RoadmapItem[]> {
    try {
      const response = await api.get<RoadmapItem[]>(`/roadmap/${roadmapId}/items`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to fetch roadmap items"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Get roadmap item by ID
  async getRoadmapItemById(itemId: number): Promise<RoadmapItem> {
    try {
      const response = await api.get<RoadmapItem>(`/roadmap/items/${itemId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to fetch roadmap item"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },

  // Update roadmap item
  async updateRoadmapItem(itemId: number, data: UpdateRoadmapItemData): Promise<RoadmapItem> {
    try {
      const response = await api.patch<RoadmapItem>(`/roadmap/items/${itemId}`, data);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // Check for network errors
        if (!error.response && error.code === "ERR_NETWORK") {
          throw new Error("Network error: Unable to connect to server");
        }
        throw new Error(
          error.response?.data?.message || "Failed to update roadmap item"
        );
      }
      throw new Error("An unexpected error occurred");
    }
  },
};
