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
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type { Module, CreateModuleInput, UpdateModuleInput } from "@/types";

// ============================================
// Module Service
// ============================================

/**
 * Get a single module by ID
 */
export async function getModule(moduleId: string): Promise<Module | null> {
  const docRef = doc(db, COLLECTIONS.MODULES, moduleId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Module;
}

/**
 * Get all modules for a course
 */
export async function getModulesByCourse(courseId: string): Promise<Module[]> {
  try {
    // Try with orderBy first (requires composite index)
    const q = query(
      collection(db, COLLECTIONS.MODULES),
      where("courseId", "==", courseId),
      orderBy("order", "asc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Module[];
  } catch (error) {
    // If index error, fallback to query without orderBy and sort manually
    console.warn(
      "Firestore index not available, fetching without orderBy:",
      error
    );

    const q = query(
      collection(db, COLLECTIONS.MODULES),
      where("courseId", "==", courseId)
    );

    const snapshot = await getDocs(q);

    const modules = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Module[];

    // Sort manually by order field
    return modules.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
}

/**
 * Create a new module
 */
export async function createModule(
  data: CreateModuleInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.MODULES, customId)
    : doc(collection(db, COLLECTIONS.MODULES));

  await setDoc(docRef, {
    ...data,
    contentIds: data.contentIds ?? [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Update course's moduleIds
  const courseRef = doc(db, COLLECTIONS.COURSES, data.courseId);
  const courseSnap = await getDoc(courseRef);

  if (courseSnap.exists()) {
    const moduleIds = courseSnap.data().moduleIds ?? [];
    await updateDoc(courseRef, {
      moduleIds: [...moduleIds, docRef.id],
      updatedAt: serverTimestamp(),
    });
  }

  return docRef.id;
}

/**
 * Update a module
 */
export async function updateModule(
  moduleId: string,
  data: UpdateModuleInput
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.MODULES, moduleId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a module
 */
export async function deleteModule(moduleId: string): Promise<void> {
  const moduleDoc = await getModule(moduleId);
  if (!moduleDoc) return;

  // Remove from course's moduleIds
  const courseRef = doc(db, COLLECTIONS.COURSES, moduleDoc.courseId);
  const courseSnap = await getDoc(courseRef);

  if (courseSnap.exists()) {
    const moduleIds = (courseSnap.data().moduleIds ?? []) as string[];
    await updateDoc(courseRef, {
      moduleIds: moduleIds.filter((id) => id !== moduleId),
      updatedAt: serverTimestamp(),
    });
  }

  // Delete the module
  await deleteDoc(doc(db, COLLECTIONS.MODULES, moduleId));
}

/**
 * Reorder modules within a course
 */
export async function reorderModules(
  courseId: string,
  moduleIds: string[]
): Promise<void> {
  const batch = writeBatch(db);

  moduleIds.forEach((moduleId, index) => {
    const moduleRef = doc(db, COLLECTIONS.MODULES, moduleId);
    batch.update(moduleRef, {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });

  // Update course moduleIds order
  const courseRef = doc(db, COLLECTIONS.COURSES, courseId);
  batch.update(courseRef, {
    moduleIds,
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
}

/**
 * Get module with contents
 */
export async function getModuleWithContents(
  moduleId: string
): Promise<{ module: Module; contents: unknown[] } | null> {
  const module = await getModule(moduleId);
  if (!module) return null;

  // Fetch contents
  const contentsQuery = query(
    collection(db, COLLECTIONS.CONTENTS),
    where("moduleId", "==", moduleId),
    orderBy("order", "asc")
  );

  const contentsSnapshot = await getDocs(contentsQuery);
  const contents = contentsSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return { module, contents };
}

/**
 * Calculate module duration from contents
 */
export async function calculateModuleDuration(
  moduleId: string
): Promise<number> {
  const q = query(
    collection(db, COLLECTIONS.CONTENTS),
    where("moduleId", "==", moduleId)
  );

  const snapshot = await getDocs(q);
  let totalSeconds = 0;

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    if (data.durationSeconds) {
      totalSeconds += data.durationSeconds;
    }
  });

  return Math.ceil(totalSeconds / 60); // Return in minutes
}
