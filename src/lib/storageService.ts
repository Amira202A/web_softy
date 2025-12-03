import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  type UploadTaskSnapshot,
} from "firebase/storage";
import { storage } from "./firebase";
import { v4 as uuidv4 } from "uuid";

// ============================================
// Types
// ============================================

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  progress: number;
  state: "running" | "paused" | "success" | "canceled" | "error";
}

export interface UploadResult {
  storagePath: string;
  downloadUrl: string;
  fileName: string;
  fileSize: number;
  contentType: string;
}

type ProgressCallback = (progress: UploadProgress) => void;

// ============================================
// File Upload
// ============================================

export async function uploadFile(
  file: File,
  path: string,
  onProgress?: ProgressCallback
): Promise<UploadResult> {
  const fileExtension = file.name.split(".").pop();
  const fileName = `${uuidv4()}.${fileExtension}`;
  const storagePath = `${path}/${fileName}`;
  const storageRef = ref(storage, storagePath);

  const metadata = {
    contentType: file.type,
    customMetadata: {
      originalName: file.name,
      uploadedAt: new Date().toISOString(),
    },
  };

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on(
      "state_changed",
      (snapshot: UploadTaskSnapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;

        onProgress?.({
          bytesTransferred: snapshot.bytesTransferred,
          totalBytes: snapshot.totalBytes,
          progress,
          state: snapshot.state as UploadProgress["state"],
        });
      },
      (error) => {
        reject(error);
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);

        resolve({
          storagePath,
          downloadUrl,
          fileName,
          fileSize: file.size,
          contentType: file.type,
        });
      }
    );
  });
}

// ============================================
// Specialized Uploads
// ============================================

export async function uploadVideo(
  file: File,
  courseId: string,
  moduleId: string,
  onProgress?: ProgressCallback
): Promise<UploadResult> {
  const path = `courses/${courseId}/modules/${moduleId}/videos`;
  return uploadFile(file, path, onProgress);
}

export async function uploadPdf(
  file: File,
  courseId: string,
  moduleId: string,
  onProgress?: ProgressCallback
): Promise<UploadResult> {
  const path = `courses/${courseId}/modules/${moduleId}/pdfs`;
  return uploadFile(file, path, onProgress);
}

export async function uploadAvatar(
  file: File,
  userId: string,
  onProgress?: ProgressCallback
): Promise<UploadResult> {
  const path = `users/${userId}/avatars`;
  return uploadFile(file, path, onProgress);
}

export async function uploadCourseThumbnail(
  file: File,
  courseId: string,
  onProgress?: ProgressCallback
): Promise<UploadResult> {
  const path = `courses/${courseId}/thumbnails`;
  return uploadFile(file, path, onProgress);
}

export async function uploadCertificate(
  file: Blob,
  userId: string,
  courseId: string
): Promise<UploadResult> {
  const fileName = `certificate_${courseId}_${Date.now()}.pdf`;
  const storagePath = `certificates/${userId}/${fileName}`;
  const storageRef = ref(storage, storagePath);

  const metadata = {
    contentType: "application/pdf",
    customMetadata: {
      userId,
      courseId,
      generatedAt: new Date().toISOString(),
    },
  };

  const uploadTask = uploadBytesResumable(storageRef, file, metadata);
  await uploadTask;

  const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);

  return {
    storagePath,
    downloadUrl,
    fileName,
    fileSize: file.size,
    contentType: "application/pdf",
  };
}

// ============================================
// File Deletion
// ============================================

export async function deleteFile(storagePath: string): Promise<void> {
  const storageRef = ref(storage, storagePath);
  await deleteObject(storageRef);
}

// ============================================
// URL Helpers
// ============================================

export async function getFileUrl(storagePath: string): Promise<string> {
  const storageRef = ref(storage, storagePath);
  return getDownloadURL(storageRef);
}

// ============================================
// Validation
// ============================================

export function validateFileSize(file: File, maxSizeBytes: number): boolean {
  return file.size <= maxSizeBytes;
}

export function validateFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

export const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
];

export const ALLOWED_PDF_TYPES = ["application/pdf"];

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];
