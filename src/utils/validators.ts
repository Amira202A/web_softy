import { z } from "zod";

// ============================================
// Auth Schemas
// ============================================

export const loginSchema = z.object({
  email: z.string().min(1, "L'email est requis").email("Email invalide"),
  password: z
    .string()
    .min(1, "Le mot de passe est requis")
    .min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export const signupSchema = z
  .object({
    displayName: z
      .string()
      .min(1, "Le nom est requis")
      .min(2, "Le nom doit contenir au moins 2 caractères")
      .max(50, "Le nom doit contenir au maximum 50 caractères"),
    email: z.string().min(1, "L'email est requis").email("Email invalide"),
    password: z
      .string()
      .min(1, "Le mot de passe est requis")
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
      .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre"),
    confirmPassword: z
      .string()
      .min(1, "La confirmation du mot de passe est requise"),
    role: z.enum(["student", "teacher"]).default("student"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, "L'email est requis").email("Email invalide"),
});

// ============================================
// Profile Schemas
// ============================================

export const profileSchema = z.object({
  displayName: z
    .string()
    .min(1, "Le nom est requis")
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  bio: z
    .string()
    .max(500, "La bio doit contenir au maximum 500 caractères")
    .optional(),
  skills: z.array(z.string()).optional(),
  contacts: z
    .object({
      phone: z.string().optional(),
      website: z.string().url("URL invalide").optional().or(z.literal("")),
      linkedin: z.string().url("URL invalide").optional().or(z.literal("")),
      twitter: z.string().optional(),
    })
    .optional(),
});

// ============================================
// Course Schemas
// ============================================

export const courseSchema = z.object({
  title: z
    .string()
    .min(1, "Le titre est requis")
    .min(5, "Le titre doit contenir au moins 5 caractères")
    .max(100, "Le titre doit contenir au maximum 100 caractères"),
  description: z
    .string()
    .min(1, "La description est requise")
    .min(20, "La description doit contenir au moins 20 caractères")
    .max(2000, "La description doit contenir au maximum 2000 caractères"),
  level: z
    .enum(["beginner", "intermediate", "advanced"])
    .describe("Le niveau est requis"),
  category: z.string().min(1, "La catégorie est requise"),
  type: z.enum(["free", "paid", "preview"]).describe("Le type est requis"),
  price: z.number().min(0, "Le prix doit être positif").optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  tags: z.array(z.string()).optional(),
});

// ============================================
// Module Schemas
// ============================================

export const moduleSchema = z.object({
  title: z
    .string()
    .min(1, "Le titre est requis")
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(100, "Le titre doit contenir au maximum 100 caractères"),
  description: z
    .string()
    .max(500, "La description doit contenir au maximum 500 caractères")
    .optional(),
  order: z.number().int().min(0),
});

// ============================================
// Quiz Schemas
// ============================================

export const questionSchema = z
  .object({
    type: z.enum(["mcq", "true_false", "short"]),
    prompt: z
      .string()
      .min(1, "La question est requise")
      .min(5, "La question doit contenir au moins 5 caractères"),
    options: z.array(z.string()).optional(),
    correctAnswer: z.union([z.string(), z.array(z.string())]),
    points: z.number().int().min(1, "Les points doivent être au moins 1"),
    explanation: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.type === "mcq") {
        return data.options && data.options.length >= 2;
      }
      return true;
    },
    {
      message: "Un QCM doit avoir au moins 2 options",
      path: ["options"],
    }
  );

export const quizSchema = z.object({
  title: z
    .string()
    .min(1, "Le titre est requis")
    .min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().optional(),
  passingScore: z
    .number()
    .int()
    .min(0, "Le score de passage doit être positif")
    .max(100, "Le score de passage doit être au maximum 100"),
  timeLimitSeconds: z
    .number()
    .int()
    .min(60, "Le temps limite doit être au moins 1 minute")
    .optional(),
  showCorrections: z.boolean().default(true),
  shuffleQuestions: z.boolean().default(false),
  shuffleOptions: z.boolean().default(false),
  questions: z
    .array(questionSchema)
    .min(1, "Au moins une question est requise"),
});

// ============================================
// Promotion Schemas
// ============================================

export const promotionSchema = z
  .object({
    name: z
      .string()
      .min(1, "Le nom est requis")
      .max(100, "Le nom doit contenir au maximum 100 caractères"),
    code: z
      .string()
      .min(3, "Le code doit contenir au moins 3 caractères")
      .max(20, "Le code doit contenir au maximum 20 caractères")
      .regex(
        /^[A-Z0-9_-]+$/i,
        "Le code ne peut contenir que des lettres, chiffres, tirets et underscores"
      )
      .optional(),
    description: z.string().max(500).optional(),
    discountType: z.enum(["percentage", "fixed", "free"]),
    discountValue: z.number().min(0, "La valeur doit être positive").optional(),
    appliesTo: z.enum(["all", "paid", "specific"]),
    courseIds: z.array(z.string()).optional(),
    usageLimit: z.number().int().min(1).optional(),
    startDate: z.date(),
    endDate: z.date(),
    active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.discountType !== "free" && !data.discountValue) {
        return false;
      }
      if (
        data.discountType === "percentage" &&
        data.discountValue &&
        data.discountValue > 100
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Valeur de réduction invalide",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) => {
      return data.endDate > data.startDate;
    },
    {
      message: "La date de fin doit être après la date de début",
      path: ["endDate"],
    }
  );

// ============================================
// Subscription Plan Schemas
// ============================================

export const subscriptionPlanSchema = z.object({
  name: z
    .string()
    .min(1, "Le nom est requis")
    .max(50, "Le nom doit contenir au maximum 50 caractères"),
  description: z.string().max(500).optional(),
  price: z.number().min(0, "Le prix doit être positif"),
  durationDays: z.number().int().min(1, "La durée doit être au moins 1 jour"),
  features: z
    .array(z.string())
    .min(1, "Au moins une fonctionnalité est requise"),
  maxCourses: z.number().int().min(1).optional(),
  isPopular: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

// ============================================
// Review Schema
// ============================================

export const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "La note doit être entre 1 et 5")
    .max(5, "La note doit être entre 1 et 5"),
  comment: z
    .string()
    .max(1000, "Le commentaire doit contenir au maximum 1000 caractères")
    .optional(),
});

// ============================================
// Type Exports
// ============================================

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type CourseInput = z.infer<typeof courseSchema>;
export type ModuleInput = z.infer<typeof moduleSchema>;
export type QuestionInput = z.infer<typeof questionSchema>;
export type QuizInput = z.infer<typeof quizSchema>;
export type PromotionInput = z.infer<typeof promotionSchema>;
export type SubscriptionPlanInput = z.infer<typeof subscriptionPlanSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;

// ============================================
// Sanitization
// ============================================

const dangerousPatterns = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=/gi,
  /<iframe/gi,
  /<embed/gi,
  /<object/gi,
];

export function sanitizeHtml(input: string): string {
  let sanitized = input;

  for (const pattern of dangerousPatterns) {
    sanitized = sanitized.replace(pattern, "");
  }

  return sanitized.trim();
}

export function sanitizeInput(input: unknown): unknown {
  if (typeof input === "string") {
    return sanitizeHtml(input);
  }

  if (Array.isArray(input)) {
    return input.map(sanitizeInput);
  }

  if (input !== null && typeof input === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }

  return input;
}
