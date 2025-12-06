import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Clock,
  FileText,
  Globe,
  PlayCircle,
  ShoppingCart,
  Star,
  Users,
  Video,
  Play,
} from "lucide-react";
import { useState, useMemo } from "react";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Separator } from "../../components/ui/separator";
import { Skeleton } from "../../components/ui/skeleton";
import { useCart } from "../../hooks/useCart";
import { useCourse, useEnrolledCourses } from "../../hooks/useCourse";
import { useModulesByCourse } from "../../hooks/useModule";
import { useAuth } from "../../hooks/useAuth";

export const Route = createLazyFileRoute("/courses/$courseId")({
  component: CourseDetailPage,
});

function CourseDetailPage() {
  const { courseId } = Route.useParams();
  const navigate = Route.useNavigate();
  const { addToCart, isInCart } = useCart();
  const { user } = useAuth();
  const { data: course, isLoading, error } = useCourse(courseId);
  const { data: modules = [], isLoading: isLoadingModules, error: modulesError } =
    useModulesByCourse(courseId);
  const { data: enrolledCourses } = useEnrolledCourses(user?.id);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);

  const isEnrolled = useMemo(() => {
    if (!enrolledCourses || !courseId) return false;
    return enrolledCourses.some((c) => c.id === courseId);
  }, [enrolledCourses, courseId]);

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleAddToCart = () => {
    if (course) addToCart(course);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
          <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-8 w-64 mb-4 bg-slate-700" />
            <Skeleton className="h-12 w-full max-w-2xl mb-4 bg-slate-700" />
            <Skeleton className="h-6 w-full max-w-xl bg-slate-700" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Course Not Found
          </h1>
          <p className="text-gray-600 mb-4">
            The course you are looking for does not exist.
          </p>
          <Button onClick={() => navigate({ to: "/courses" })}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Courses
          </Button>
        </div>
      </div>
    );
  }

  const alreadyInCart = isInCart(course.id);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ---------------- HEADER + VIDEO EN 2 COLONNES ---------------- */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="container mx-auto px-4 py-12">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* ----------- COLONNE GAUCHE : TEXTE ----------- */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 text-slate-400 mb-4">
                <button
                  onClick={() => navigate({ to: "/courses" })}
                  className="hover:text-white transition-colors"
                >
                  Courses
                </button>
                <span>/</span>
                <span className="capitalize">{course.category}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 mb-4">
                <h1 className="text-3xl md:text-4xl font-bold">{course.title}</h1>
                {course.status === "published" && (
                  <Badge className="bg-amber-500 text-white">Published</Badge>
                )}
              </div>

              <p className="text-lg text-slate-300 max-w-3xl mb-6">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <span className="font-semibold">
                    {course.ratingAvg?.toFixed(1) || "N/A"}
                  </span>
                  <span className="text-slate-400">
                    ({course.ratingCount || 0} reviews)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{course.enrollmentCount || 0} students</span>
                </div>

                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  <span className="capitalize">{course.level}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-6">
                <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">
                    {course.teacherName?.charAt(0) || "T"}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Created by</p>
                  <p className="font-medium">{course.teacherName}</p>
                </div>
              </div>
            </motion.div>

            {/* ----------- COLONNE DROITE : VIDEO ----------- */}
            <div className="w-full">
              <div className="aspect-video rounded-xl overflow-hidden shadow-lg bg-black">
                <iframe
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                  title="Course Introduction"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ---------------- RESTE DU CODE (modules, tags, sidebar) ---------------- */}

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 space-y-8">

            {course.previewVideoUrl && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PlayCircle className="w-5 h-5" />
                    Course Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <video
                      src={course.previewVideoUrl}
                      controls
                      className="w-full h-full"
                      poster={course.thumbnailUrl}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Course Content
                </CardTitle>
                <p className="text-sm text-gray-500">
                  {isLoadingModules
                    ? "Loading..."
                    : `${modules.length} modules`}
                </p>
              </CardHeader>

              <CardContent className="space-y-3">
                {isLoadingModules ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-lg" />
                    ))}
                  </div>
                ) : modulesError ? (
                  <p className="text-red-500 text-center py-8">
                    Failed to load modules. Please try again later.
                  </p>
                ) : modules.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No modules available for this course yet.
                  </p>
                ) : (
                  modules.map((module, index) => (
                    <div
                      key={module.id}
                      className="border rounded-lg overflow-hidden"
                    >
                      <button
                        onClick={() => toggleModule(module.id)}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm font-medium">
                            {index + 1}
                          </span>
                          <span className="font-medium text-left">
                            {module.title}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 transition-transform ${
                            expandedModules.includes(module.id)
                              ? "rotate-180"
                              : ""
                          }`}
                        />
                      </button>

                      {expandedModules.includes(module.id) && (
                        <div className="px-4 pb-4 pt-0 border-t bg-gray-50">
                          <p className="text-gray-600 text-sm py-3">
                            {module.description ||
                              "No description available."}
                          </p>

                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Video className="w-4 h-4" />
                              Video lesson
                            </span>
                            <span className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              Resources
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {course.tags && course.tags.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* ---------------- SIDEBAR DROITE ---------------- */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="sticky top-24"
            >
              <Card className="shadow-xl">
                {course.thumbnailUrl && (
                  <div className="aspect-video overflow-hidden rounded-t-lg">
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <CardContent className="p-6 space-y-6">
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold">
                      {course.price === 0
                        ? "Free"
                        : `${course.price?.toFixed(2)} TND`}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {isEnrolled ? (
                      <Button
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                        size="lg"
                        onClick={() =>
                          navigate({
                            to: "/student/courses/$courseId",
                            params: { courseId: course.id },
                          })
                        }
                      >
                        <Play className="w-5 h-5 mr-2" />
                        View Course
                      </Button>
                    ) : alreadyInCart ? (
                      <Button
                        className="w-full"
                        size="lg"
                        onClick={() => navigate({ to: "/cart" })}
                      >
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        View Cart
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        size="lg"
                        onClick={handleAddToCart}
                      >
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        Add to Cart
                      </Button>
                    )}
                  </div>

                  <Separator />

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span>Full lifetime access</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <BookOpen className="w-4 h-4 text-gray-400" />
                      <span>{modules.length} modules</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <span className="capitalize">{course.level} level</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="capitalize">{course.type}</span>
                    </div>
                  </div>

                </CardContent>
              </Card>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
