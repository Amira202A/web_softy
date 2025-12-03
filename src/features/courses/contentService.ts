import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { ref, deleteObject } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type { Content, CreateContentInput, UpdateContentInput } from "@/types";

// ============================================
// Content Service
// ============================================

/**
 * Get a single content by ID
 */
export async function getContent(contentId: string): Promise<Content | null> {
  const docRef = doc(db, COLLECTIONS.CONTENTS, contentId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Content;
}

/**
 * Get all contents for a module
 */
export async function getContentsByModule(
  moduleId: string
): Promise<Content[]> {
  const q = query(
    collection(db, COLLECTIONS.CONTENTS),
    where("moduleId", "==", moduleId),
    orderBy("order", "asc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Content[];
}

/**
 * Create a new content
 */
export async function createContent(
  data: CreateContentInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.CONTENTS, customId)
    : doc(collection(db, COLLECTIONS.CONTENTS));

  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Update module's contentIds
  const moduleRef = doc(db, COLLECTIONS.MODULES, data.moduleId);
  const moduleSnap = await getDoc(moduleRef);

  if (moduleSnap.exists()) {
    const contentIds = moduleSnap.data().contentIds ?? [];
    await updateDoc(moduleRef, {
      contentIds: [...contentIds, docRef.id],
      updatedAt: serverTimestamp(),
    });
  }

  return docRef.id;
}

/**
 * Update a content
 */
export async function updateContent(
  contentId: string,
  data: UpdateContentInput
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.CONTENTS, contentId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a content
 */
export async function deleteContent(
  contentId: string,
  deleteFile = true
): Promise<void> {
  const content = await getContent(contentId);
  if (!content) return;

  // Delete file from storage if requested
  if (deleteFile && content.storagePath) {
    try {
      const storageRef = ref(storage, content.storagePath);
      await deleteObject(storageRef);
    } catch (error) {
      console.error("Failed to delete storage file:", error);
    }
  }

  // Remove from module's contentIds
  const moduleRef = doc(db, COLLECTIONS.MODULES, content.moduleId);
  const moduleSnap = await getDoc(moduleRef);

  if (moduleSnap.exists()) {
    const contentIds = (moduleSnap.data().contentIds ?? []) as string[];
    await updateDoc(moduleRef, {
      contentIds: contentIds.filter((id) => id !== contentId),
      updatedAt: serverTimestamp(),
    });
  }

  // Delete the content document
  await deleteDoc(doc(db, COLLECTIONS.CONTENTS, contentId));
}

/**
 * Reorder contents within a module
 */
export async function reorderContents(
  moduleId: string,
  contentIds: string[]
): Promise<void> {
  const batch = writeBatch(db);

  contentIds.forEach((contentId, index) => {
    const contentRef = doc(db, COLLECTIONS.CONTENTS, contentId);
    batch.update(contentRef, {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });

  // Update module contentIds order
  const moduleRef = doc(db, COLLECTIONS.MODULES, moduleId);
  batch.update(moduleRef, {
    contentIds,
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
}

/**
 * Get video contents for a course
 */
export async function getCourseVideos(courseId: string): Promise<Content[]> {
  // First get all modules for the course
  const modulesQuery = query(
    collection(db, COLLECTIONS.MODULES),
    where("courseId", "==", courseId)
  );
  const modulesSnapshot = await getDocs(modulesQuery);
  const moduleIds = modulesSnapshot.docs.map((doc) => doc.id);

  if (moduleIds.length === 0) return [];

  // Then get video contents
  const contents: Content[] = [];
  for (const moduleId of moduleIds) {
    const contentsQuery = query(
      collection(db, COLLECTIONS.CONTENTS),
      where("moduleId", "==", moduleId),
      where("type", "==", "video"),
      orderBy("order", "asc")
    );
    const contentsSnapshot = await getDocs(contentsQuery);
    contents.push(
      ...contentsSnapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          }) as Content
      )
    );
  }

  return contents;
}

/**
 * Get PDF contents for a course
 */
export async function getCoursePDFs(courseId: string): Promise<Content[]> {
  // First get all modules for the course
  const modulesQuery = query(
    collection(db, COLLECTIONS.MODULES),
    where("courseId", "==", courseId)
  );
  const modulesSnapshot = await getDocs(modulesQuery);
  const moduleIds = modulesSnapshot.docs.map((doc) => doc.id);

  if (moduleIds.length === 0) return [];

  // Then get PDF contents
  const contents: Content[] = [];
  for (const moduleId of moduleIds) {
    const contentsQuery = query(
      collection(db, COLLECTIONS.CONTENTS),
      where("moduleId", "==", moduleId),
      where("type", "==", "pdf"),
      orderBy("order", "asc")
    );
    const contentsSnapshot = await getDocs(contentsQuery);
    contents.push(
      ...contentsSnapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          }) as Content
      )
    );
  }

  return contents;
}
