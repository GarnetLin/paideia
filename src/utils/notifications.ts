/**
 * Simple notification utility for toast messages
 */

type NotificationType = "success" | "error" | "warning" | "info";

interface NotificationOptions {
  duration?: number;
}

class NotificationManager {
  private container: HTMLElement | null = null;

  constructor() {
    this.createContainer();
  }

  private createContainer() {
    if (typeof window === "undefined") return;

    // Remove existing container if it exists
    const existingContainer = document.getElementById("notification-container");
    if (existingContainer) {
      existingContainer.remove();
    }

    // Create new container
    this.container = document.createElement("div");
    this.container.id = "notification-container";
    this.container.style.cssText = `
      position: fixed;
      top: 2rem;
      right: 2rem;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
  }

  private getIcon(type: NotificationType): string {
    const icons = {
      success: "✅",
      error: "❌",
      warning: "⚠️",
      info: "ℹ️",
    };
    return icons[type];
  }

  private getStyles(type: NotificationType): string {
    const baseStyles = `
      max-width: 400px;
      min-width: 300px;
      border-radius: 0.5rem;
      padding: 1rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: slideInRight 0.3s ease-out;
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.875rem;
      font-weight: 500;
    `;

    const typeStyles = {
      success: `background: #10b981; color: white;`,
      error: `background: #ef4444; color: white;`,
      warning: `background: #f59e0b; color: white;`,
      info: `background: #3b82f6; color: white;`,
    };

    return baseStyles + typeStyles[type];
  }

  private showNotification(
    type: NotificationType,
    message: string,
    options?: NotificationOptions
  ) {
    if (!this.container) {
      this.createContainer();
    }

    const notification = document.createElement("div");
    notification.style.cssText = this.getStyles(type);
    notification.innerHTML = `
      <span>${this.getIcon(type)}</span>
      <span>${message}</span>
      <button 
        style="margin-left: auto; background: none; border: none; color: white; cursor: pointer; font-size: 1.2rem; opacity: 0.7;"
        onclick="this.parentElement.remove()"
      >×</button>
    `;

    this.container!.appendChild(notification);

    // Auto-remove after duration
    const duration = options?.duration || 3000;
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, duration);
  }

  success(message: string, options?: NotificationOptions) {
    this.showNotification("success", message, options);
  }

  error(message: string, options?: NotificationOptions) {
    this.showNotification("error", message, options);
  }

  warning(message: string, options?: NotificationOptions) {
    this.showNotification("warning", message, options);
  }

  info(message: string, options?: NotificationOptions) {
    this.showNotification("info", message, options);
  }

  clear() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}

// Create singleton instance
const notificationManager = new NotificationManager();

// Add CSS animations
if (
  typeof window !== "undefined" &&
  !document.getElementById("notification-styles")
) {
  const style = document.createElement("style");
  style.id = "notification-styles";
  style.textContent = `
    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @media (max-width: 768px) {
      #notification-container {
        top: 1rem !important;
        right: 1rem !important;
        left: 1rem !important;
        max-width: none !important;
        min-width: auto !important;
      }
    }
  `;
  document.head.appendChild(style);
}

// Export simple functions
export const notify = {
  success: (message: string, options?: NotificationOptions) =>
    notificationManager.success(message, options),
  error: (message: string, options?: NotificationOptions) =>
    notificationManager.error(message, options),
  warning: (message: string, options?: NotificationOptions) =>
    notificationManager.warning(message, options),
  info: (message: string, options?: NotificationOptions) =>
    notificationManager.info(message, options),
  clear: () => notificationManager.clear(),
};

export default notify;
