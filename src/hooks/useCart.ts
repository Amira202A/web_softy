import { useState, useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "./useAuth";
import { queryKeys } from "@/query/queryClient";
import { COLLECTIONS } from "@/config/constants";
import type { Cart, CartItem, Course } from "@/types";

// ============================================
// Cart Hook
// ============================================

export function useCart() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [localCart, setLocalCart] = useState<CartItem[]>([]);

  const userId = user?.id;

  // Fetch cart from Firestore if user is authenticated
  const { data: firestoreCart, isLoading } = useQuery({
    queryKey: queryKeys.cart.user(userId ?? ""),
    queryFn: async () => {
      if (!userId) return null;
      const cartRef = doc(db, COLLECTIONS.CARTS, userId);
      const cartSnap = await getDoc(cartRef);

      if (!cartSnap.exists()) {
        return null;
      }

      return {
        id: cartSnap.id,
        ...cartSnap.data(),
      } as Cart;
    },
    enabled: !!userId,
  });

  // Merge local cart with Firestore cart when user logs in
  const cart = useMemo(() => {
    if (userId && firestoreCart) {
      return firestoreCart.items;
    }
    return localCart;
  }, [userId, firestoreCart, localCart]);

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async (course: Course) => {
      const cartItem: CartItem = {
        courseId: course.id,
        courseTitle: course.title,
        price: course.price ?? 0,
        thumbnailUrl: course.thumbnailUrl ?? "",
        addedAt: new Date(),
      };

      if (userId) {
        const cartRef = doc(db, COLLECTIONS.CARTS, userId);
        const cartSnap = await getDoc(cartRef);

        if (cartSnap.exists()) {
          await updateDoc(cartRef, {
            items: arrayUnion(cartItem),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(cartRef, {
            userId,
            items: [cartItem],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        setLocalCart((prev) => {
          if (prev.some((item) => item.courseId === course.id)) {
            return prev;
          }
          return [...prev, cartItem];
        });
      }

      return cartItem;
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.cart.user(userId),
        });
      }
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: async (courseId: string) => {
      if (userId) {
        const cartRef = doc(db, COLLECTIONS.CARTS, userId);
        const cartSnap = await getDoc(cartRef);

        if (cartSnap.exists()) {
          const cartData = cartSnap.data() as Cart;
          const itemToRemove = cartData.items.find(
            (item) => item.courseId === courseId
          );

          if (itemToRemove) {
            await updateDoc(cartRef, {
              items: arrayRemove(itemToRemove),
              updatedAt: serverTimestamp(),
            });
          }
        }
      } else {
        setLocalCart((prev) =>
          prev.filter((item) => item.courseId !== courseId)
        );
      }

      return courseId;
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.cart.user(userId),
        });
      }
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      if (userId) {
        const cartRef = doc(db, COLLECTIONS.CARTS, userId);
        await updateDoc(cartRef, {
          items: [],
          promotionCode: null,
          promotionId: null,
          discountAmount: null,
          updatedAt: serverTimestamp(),
        });
      } else {
        setLocalCart([]);
      }
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.cart.user(userId),
        });
      }
    },
  });

  // Apply promotion mutation
  const applyPromotionMutation = useMutation({
    mutationFn: async ({
      promotionCode,
      promotionId,
      discountAmount,
    }: {
      promotionCode: string;
      promotionId: string;
      discountAmount: number;
    }) => {
      if (!userId) {
        throw new Error("Must be logged in to apply promotions");
      }

      const cartRef = doc(db, COLLECTIONS.CARTS, userId);
      await updateDoc(cartRef, {
        promotionCode,
        promotionId,
        discountAmount,
        updatedAt: serverTimestamp(),
      });
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.cart.user(userId),
        });
      }
    },
  });

  // Computed values
  const itemCount = cart.length;

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price, 0);
  }, [cart]);

  const discountAmount = firestoreCart?.discountAmount ?? 0;
  const total = Math.max(0, subtotal - discountAmount);

  const isInCart = useCallback(
    (courseId: string) => cart.some((item) => item.courseId === courseId),
    [cart]
  );

  // Actions
  const addToCart = useCallback(
    (course: Course) => addToCartMutation.mutate(course),
    [addToCartMutation]
  );

  const removeFromCart = useCallback(
    (courseId: string) => removeFromCartMutation.mutate(courseId),
    [removeFromCartMutation]
  );

  const clearCart = useCallback(
    () => clearCartMutation.mutate(),
    [clearCartMutation]
  );

  const applyPromotion = useCallback(
    (code: string, id: string, discount: number) =>
      applyPromotionMutation.mutate({
        promotionCode: code,
        promotionId: id,
        discountAmount: discount,
      }),
    [applyPromotionMutation]
  );

  const removePromotion = useCallback(async () => {
    if (!userId) return;

    const cartRef = doc(db, COLLECTIONS.CARTS, userId);
    await updateDoc(cartRef, {
      promotionCode: null,
      promotionId: null,
      discountAmount: 0,
      updatedAt: serverTimestamp(),
    });

    queryClient.invalidateQueries({
      queryKey: queryKeys.cart.user(userId),
    });
  }, [userId, queryClient]);

  return {
    cart,
    itemCount,
    subtotal,
    discountAmount,
    total,
    promotionCode: firestoreCart?.promotionCode,
    isLoading,
    isInCart,
    addToCart,
    removeFromCart,
    clearCart,
    applyPromotion,
    removePromotion,
    isAddingToCart: addToCartMutation.isPending,
    isRemovingFromCart: removeFromCartMutation.isPending,
  };
}
