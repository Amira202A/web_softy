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
  limit,
  startAfter,
  serverTimestamp,
  type QueryConstraint,
  type DocumentData,
  type WhereFilterOp,
  type OrderByDirection,
  type DocumentSnapshot,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import type { BaseDocument } from "@/types";

// ============================================
// Generic CRUD Operations
// ============================================

export interface QueryOptions {
  filters?: Array<{
    field: string;
    operator: WhereFilterOp;
    value: unknown;
  }>;
  orderByField?: string;
  orderDirection?: OrderByDirection;
  limitCount?: number;
  startAfterDoc?: DocumentSnapshot;
}

export async function getDocument<T extends BaseDocument>(
  collectionName: string,
  documentId: string
): Promise<T | null> {
  const docRef = doc(db, collectionName, documentId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as T;
}

export async function getDocuments<T extends BaseDocument>(
  collectionName: string,
  options: QueryOptions = {}
): Promise<T[]> {
  const constraints: QueryConstraint[] = [];

  if (options.filters) {
    for (const filter of options.filters) {
      constraints.push(where(filter.field, filter.operator, filter.value));
    }
  }

  if (options.orderByField) {
    constraints.push(
      orderBy(options.orderByField, options.orderDirection || "asc")
    );
  }

  if (options.limitCount) {
    constraints.push(limit(options.limitCount));
  }

  if (options.startAfterDoc) {
    constraints.push(startAfter(options.startAfterDoc));
  }

  const q = query(collection(db, collectionName), ...constraints);
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];
}

export async function createDocument<T extends DocumentData>(
  collectionName: string,
  data: T,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, collectionName, customId)
    : doc(collection(db, collectionName));

  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateDocument<T extends DocumentData>(
  collectionName: string,
  documentId: string,
  data: Partial<T>
): Promise<void> {
  const docRef = doc(db, collectionName, documentId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDocument(
  collectionName: string,
  documentId: string
): Promise<void> {
  const docRef = doc(db, collectionName, documentId);
  await deleteDoc(docRef);
}

export async function batchUpdate<T extends DocumentData>(
  collectionName: string,
  updates: Array<{ id: string; data: Partial<T> }>
): Promise<void> {
  const batch = writeBatch(db);

  for (const update of updates) {
    const docRef = doc(db, collectionName, update.id);
    batch.update(docRef, {
      ...update.data,
      updatedAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export async function batchDelete(
  collectionName: string,
  documentIds: string[]
): Promise<void> {
  const batch = writeBatch(db);

  for (const id of documentIds) {
    const docRef = doc(db, collectionName, id);
    batch.delete(docRef);
  }

  await batch.commit();
}

// ============================================
// Query Builders
// ============================================

export function buildPaginatedQuery(
  collectionName: string,
  pageSize: number,
  lastDoc?: DocumentSnapshot
): ReturnType<typeof query> {
  const constraints: QueryConstraint[] = [
    orderBy("createdAt", "desc"),
    limit(pageSize),
  ];

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  return query(collection(db, collectionName), ...constraints);
}

// ============================================
// Subcollection Helpers
// ============================================

export async function getSubcollectionDocuments<T extends BaseDocument>(
  parentCollection: string,
  parentId: string,
  subcollectionName: string,
  options: QueryOptions = {}
): Promise<T[]> {
  const constraints: QueryConstraint[] = [];

  if (options.filters) {
    for (const filter of options.filters) {
      constraints.push(where(filter.field, filter.operator, filter.value));
    }
  }

  if (options.orderByField) {
    constraints.push(
      orderBy(options.orderByField, options.orderDirection || "asc")
    );
  }

  if (options.limitCount) {
    constraints.push(limit(options.limitCount));
  }

  const q = query(
    collection(db, parentCollection, parentId, subcollectionName),
    ...constraints
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];
}

export async function createSubcollectionDocument<T extends DocumentData>(
  parentCollection: string,
  parentId: string,
  subcollectionName: string,
  data: T,
  customId?: string
): Promise<string> {
  const parentRef = doc(db, parentCollection, parentId);
  const subColRef = collection(parentRef, subcollectionName);
  const docRef = customId ? doc(subColRef, customId) : doc(subColRef);

  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}
