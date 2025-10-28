/**
 * Image compression utility for reducing file sizes before upload
 * Supports resizing and quality compression for better performance
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: "image/jpeg" | "image/png" | "image/webp";
}

export interface CompressionResult {
  dataUrl: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

/**
 * Compresses an image file to reduce its size
 * @param file - The image file to compress
 * @param options - Compression options
 * @returns Promise with compression result
 */
export const compressImage = async (
  file: File,
  options: CompressionOptions = {}
): Promise<CompressionResult> => {
  const {
    maxWidth = 300,
    maxHeight = 300,
    quality = 0.8,
    format = "image/jpeg",
  } = options;

  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    if (!ctx) {
      reject(new Error("Canvas context not available"));
      return;
    }

    img.onload = () => {
      try {
        // Calculate new dimensions maintaining aspect ratio
        let { width, height } = img;
        const aspectRatio = width / height;

        if (width > height) {
          if (width > maxWidth) {
            width = maxWidth;
            height = width / aspectRatio;
          }
          if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
          }
        } else {
          if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
          }
          if (width > maxWidth) {
            width = maxWidth;
            height = width / aspectRatio;
          }
        }

        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL(format, quality);

        // Calculate compression metrics
        const originalSize = file.size;
        const compressedSize = Math.round(
          ((compressedDataUrl.length - 22) * 3) / 4
        ); // Approximate base64 size
        const compressionRatio = Math.round(
          (1 - compressedSize / originalSize) * 100
        );

        resolve({
          dataUrl: compressedDataUrl,
          originalSize,
          compressedSize,
          compressionRatio,
        });
      } catch (error) {
        reject(new Error("Failed to compress image"));
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    img.src = URL.createObjectURL(file);
  });
};

/**
 * Validates if a file is a valid image
 * @param file - The file to validate
 * @param maxSize - Maximum file size in bytes (default: 5MB)
 * @returns Validation result
 */
export const validateImageFile = (
  file: File,
  maxSize: number = 5 * 1024 * 1024
): { isValid: boolean; error?: string } => {
  // Check file type
  if (!file.type.startsWith("image/")) {
    return {
      isValid: false,
      error: "Please select a valid image file (JPEG, PNG, GIF, etc.)",
    };
  }

  // Check file size
  if (file.size > maxSize) {
    const maxSizeMB = Math.round(maxSize / (1024 * 1024));
    return {
      isValid: false,
      error: `Image size must be less than ${maxSizeMB}MB`,
    };
  }

  return { isValid: true };
};

/**
 * Creates a thumbnail from an image file
 * @param file - The image file
 * @param size - Thumbnail size (default: 150px)
 * @returns Promise with thumbnail data URL
 */
export const createThumbnail = async (
  file: File,
  size: number = 150
): Promise<string> => {
  return compressImage(file, {
    maxWidth: size,
    maxHeight: size,
    quality: 0.7,
    format: "image/jpeg",
  }).then((result) => result.dataUrl);
};

/**
 * Gets image dimensions from a file
 * @param file - The image file
 * @returns Promise with image dimensions
 */
export const getImageDimensions = (
  file: File
): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    img.src = URL.createObjectURL(file);
  });
};
