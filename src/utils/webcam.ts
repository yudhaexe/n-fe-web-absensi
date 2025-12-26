/**
 * Webcam utility functions for capturing photos
 */

export interface WebcamCapture {
    dataUrl: string; // base64 encoded image
    blob: Blob;
    timestamp: number;
}

/**
 * Request access to user's webcam
 */
export const requestWebcamAccess = async (): Promise<MediaStream> => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user', // Front camera for selfies
            },
            audio: false,
        });
        return stream;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Webcam access denied: ${error.message}`);
        }
        throw new Error('Webcam access denied');
    }
};

/**
 * Check if webcam is available
 */
export const isWebcamAvailable = (): boolean => {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
};

/**
 * Capture photo from video stream
 */
export const capturePhotoFromStream = (
    videoElement: HTMLVideoElement
): WebcamCapture => {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error('Failed to get canvas context');
    }

    // Draw the current video frame to canvas
    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    // Convert to blob and data URL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    return new Promise<WebcamCapture>((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Failed to create image blob'));
                    return;
                }
                resolve({
                    dataUrl,
                    blob,
                    timestamp: Date.now(),
                });
            },
            'image/jpeg',
            0.9
        );
    }) as any; // Simplified for sync usage
};

/**
 * Capture photo from video stream (async version)
 */
export const capturePhotoAsync = async (
    videoElement: HTMLVideoElement
): Promise<WebcamCapture> => {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
        throw new Error('Failed to get canvas context');
    }

    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    return new Promise<WebcamCapture>((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Failed to create image blob'));
                    return;
                }
                resolve({
                    dataUrl,
                    blob,
                    timestamp: Date.now(),
                });
            },
            'image/jpeg',
            0.9
        );
    });
};

/**
 * Stop webcam stream
 */
export const stopWebcamStream = (stream: MediaStream): void => {
    stream.getTracks().forEach((track) => track.stop());
};

/**
 * Resize image to reduce file size
 */
export const resizeImage = (
    dataUrl: string,
    maxWidth: number = 800,
    maxHeight: number = 600
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            let width = img.width;
            let height = img.height;

            // Calculate new dimensions
            if (width > height) {
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                }
            }

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                reject(new Error('Failed to get canvas context'));
                return;
            }

            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = dataUrl;
    });
};

/**
 * Convert data URL to blob
 */
export const dataUrlToBlob = (dataUrl: string): Blob => {
    const arr = dataUrl.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }

    return new Blob([u8arr], { type: mime });
};

/**
 * Get estimated file size from data URL (in KB)
 */
export const getDataUrlSize = (dataUrl: string): number => {
    const base64 = dataUrl.split(',')[1];
    const padding = (base64.match(/=/g) || []).length;
    const bytes = base64.length * 0.75 - padding;
    return bytes / 1024; // Convert to KB
};
