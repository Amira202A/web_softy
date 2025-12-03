import { createLazyFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  User,
  CheckCircle2,
  GraduationCap,
  BookOpen,
  Users,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { signUp, signInWithGoogle } from "@/lib/authService";
import {
  fadeSlideUp,
  staggerContainer,
  staggerItem,
} from "@/utils/animationVariants";
import { useAuth } from "@/hooks/useAuth";

export const Route = createLazyFileRoute("/teacher/signup")({
  component: TeacherSignupPage,
});

const signupSchema = z
  .object({
    displayName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

const passwordRequirements = [
  { regex: /.{8,}/, label: "At least 8 characters" },
  { regex: /[A-Z]/, label: "One uppercase letter" },
  { regex: /[a-z]/, label: "One lowercase letter" },
  { regex: /[0-9]/, label: "One number" },
];

const benefits = [
  {
    icon: BookOpen,
    title: "Create Courses",
    description: "Build and publish your own courses",
  },
  {
    icon: Users,
    title: "Reach Students",
    description: "Connect with learners worldwide",
  },
  {
    icon: TrendingUp,
    title: "Earn Revenue",
    description: "Get paid for your expertise",
  },
];

function TeacherSignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      navigateToDashboard(user.role);
    }
  }, [authLoading, isAuthenticated, user]);

  const navigateToDashboard = (role: string) => {
    switch (role) {
      case "admin":
        navigate({ to: "/admin" });
        break;
      case "teacher":
        navigate({ to: "/teacher" });
        break;
      default:
        navigate({ to: "/student" });
    }
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
  });

  // Show loading while checking auth
  if (authLoading) {
    return (
      <PublicLayout>
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </PublicLayout>
    );
  }

  // Don't render if already authenticated (will redirect)
  if (isAuthenticated && user) {
    return (
      <PublicLayout>
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        </div>
      </PublicLayout>
    );
  }

  const password = watch("password", "");

  const handleEmailSignup = async (data: SignupFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      // Sign up with "teacher" role
      await signUp(data.email, data.password, data.displayName, "teacher");
      navigate({ to: "/teacher" });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsGoogleLoading(true);
    setError(null);
    try {
      // Note: Google signup currently creates student accounts
      // For teacher accounts, use email signup
      const user = await signInWithGoogle();
      navigateToDashboard(user.role);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const getErrorMessage = (err: unknown): string => {
    if (err instanceof Error) {
      if (err.message.includes("email-already-in-use")) {
        return "An account with this email already exists";
      }
      if (err.message.includes("weak-password")) {
        return "Password is too weak";
      }
      return err.message;
    }
    return "An unexpected error occurred";
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="w-full max-w-4xl"
        >
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Left side - Benefits */}
            <motion.div variants={staggerItem} className="hidden md:block">
              <div className="text-center md:text-left mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 mb-4">
                  <GraduationCap className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Become an Instructor
                </h1>
                <p className="text-muted-foreground">
                  Share your knowledge and inspire learners around the world
                </p>
              </div>

              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={benefit.title}
                    variants={staggerItem}
                    custom={index}
                    className="flex items-start gap-4 p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                      <benefit.icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {benefit.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {benefit.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right side - Form */}
            <motion.div variants={staggerItem}>
              <Card className="border-0 shadow-2xl bg-background/80 backdrop-blur-sm">
                <CardHeader className="text-center pb-2">
                  <motion.div variants={fadeSlideUp}>
                    <div className="md:hidden inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 mb-3">
                      <GraduationCap className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold">
                      Teacher Registration
                    </CardTitle>
                    <CardDescription className="mt-2">
                      Create your instructor account
                    </CardDescription>
                  </motion.div>
                </CardHeader>
                <CardContent className="pt-4">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm"
                    >
                      {error}
                    </motion.div>
                  )}

                  <form
                    onSubmit={handleSubmit(handleEmailSignup)}
                    className="space-y-4"
                  >
                    <motion.div variants={staggerItem} className="space-y-2">
                      <Label htmlFor="displayName">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="displayName"
                          type="text"
                          placeholder="John Doe"
                          className="pl-10"
                          {...register("displayName")}
                        />
                      </div>
                      {errors.displayName && (
                        <p className="text-sm text-destructive">
                          {errors.displayName.message}
                        </p>
                      )}
                    </motion.div>

                    <motion.div variants={staggerItem} className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          className="pl-10"
                          {...register("email")}
                        />
                      </div>
                      {errors.email && (
                        <p className="text-sm text-destructive">
                          {errors.email.message}
                        </p>
                      )}
                    </motion.div>

                    <motion.div variants={staggerItem} className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pl-10 pr-10"
                          {...register("password")}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Password strength indicators */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        {passwordRequirements.map((req) => (
                          <div
                            key={req.label}
                            className={`flex items-center gap-1.5 text-xs ${
                              req.regex.test(password)
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {req.label}
                          </div>
                        ))}
                      </div>
                      {errors.password && (
                        <p className="text-sm text-destructive">
                          {errors.password.message}
                        </p>
                      )}
                    </motion.div>

                    <motion.div variants={staggerItem} className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="pl-10 pr-10"
                          {...register("confirmPassword")}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-sm text-destructive">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </motion.div>

                    <motion.div variants={staggerItem}>
                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating account...
                          </>
                        ) : (
                          "Create Teacher Account"
                        )}
                      </Button>
                    </motion.div>
                  </form>

                  <motion.div variants={staggerItem} className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or continue with
                      </span>
                    </div>
                  </motion.div>

                  <motion.div variants={staggerItem}>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isGoogleLoading}
                      onClick={handleGoogleSignup}
                      className="w-full"
                    >
                      {isGoogleLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                          <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                          />
                          <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                          />
                          <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                          />
                          <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                          />
                        </svg>
                      )}
                      Continue with Google
                    </Button>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      Note: Google sign-in creates a student account. Use email
                      registration for teacher accounts.
                    </p>
                  </motion.div>

                  <motion.p
                    variants={staggerItem}
                    className="mt-6 text-center text-sm text-muted-foreground"
                  >
                    Already have an account?{" "}
                    <Link
                      to="/login"
                      className="font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                    >
                      Sign in
                    </Link>
                  </motion.p>

                  <motion.p
                    variants={staggerItem}
                    className="mt-2 text-center text-sm text-muted-foreground"
                  >
                    Want to learn instead?{" "}
                    <Link
                      to="/signup"
                      className="font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                    >
                      Sign up as student
                    </Link>
                  </motion.p>

                  <motion.p
                    variants={staggerItem}
                    className="mt-4 text-center text-xs text-muted-foreground"
                  >
                    By creating an account, you agree to our{" "}
                    <a
                      href="#terms"
                      className="underline hover:text-foreground"
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="#privacy"
                      className="underline hover:text-foreground"
                    >
                      Privacy Policy
                    </a>
                  </motion.p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </PublicLayout>
  );
}
