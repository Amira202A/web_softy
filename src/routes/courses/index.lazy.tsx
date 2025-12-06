import { createLazyFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Star,
  Users,
  ChevronDown,
  Grid,
  List,
  BookOpen,
  Play,
  ShoppingCart,
} from "lucide-react";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedCard } from "@/components/ui/animated-card";
import { staggerContainer, staggerItem } from "@/utils/animationVariants";
import { CATEGORIES, LEVELS } from "@/config/constants";
import { formatPrice } from "@/utils/formatters";
import { usePublishedCourses, useEnrolledCourses } from "@/hooks/useCourse";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import type { Course } from "@/types";

export const Route = createLazyFileRoute("/courses/")({
  component: CoursesPage,
});

function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const { data: coursesData, isLoading, error } = usePublishedCourses();
  const { data: enrolledCourses } = useEnrolledCourses(user?.id);
  const courses = useMemo(() => coursesData?.courses || [], [coursesData]);

  // Build set of enrolled course IDs for quick lookup
  const enrolledCourseIds = useMemo(() => {
    if (!enrolledCourses) return new Set<string>();
    return new Set(enrolledCourses.map((c) => c.id));
  }, [enrolledCourses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course: Course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        !selectedCategory || course.category === selectedCategory;
      const matchesLevel = !selectedLevel || course.level === selectedLevel;
      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [courses, searchQuery, selectedCategory, selectedLevel]);

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedLevel(null);
    setSearchQuery("");
  };

  return (
    <PublicLayout>
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-16">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto"
            >
              <h1 className="text-3xl lg:text-5xl font-bold mb-4">
                Explore Our Course Catalog
              </h1>
              <p className="text-lg text-indigo-100 mb-8">
                Discover courses taught by industry experts and start learning
                today.
              </p>

              {/* Search Bar */}
              <div className="relative max-w-xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search for courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-6 text-lg bg-white text-foreground rounded-full border-0 shadow-lg"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Filters - Desktop */}
              <aside className="hidden lg:block w-64 flex-shrink-0">
                <div className="sticky top-24 space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Category</h3>
                    <div className="space-y-2">
                      {CATEGORIES.map((category) => (
                        <button
                          key={category.id}
                          onClick={() =>
                            setSelectedCategory(
                              selectedCategory === category.id
                                ? null
                                : category.id
                            )
                          }
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            selectedCategory === category.id
                              ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
                              : "hover:bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {category.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Level</h3>
                    <div className="space-y-2">
                      {LEVELS.map((level) => (
                        <button
                          key={level.id}
                          onClick={() =>
                            setSelectedLevel(
                              selectedLevel === level.id ? null : level.id
                            )
                          }
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            selectedLevel === level.id
                              ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
                              : "hover:bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {level.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(selectedCategory || selectedLevel) && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={clearFilters}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </aside>

              {/* Course Grid */}
              <div className="flex-1">
                {/* Toolbar */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      className="lg:hidden"
                      onClick={() => setShowFilters(!showFilters)}
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                      <ChevronDown
                        className={`ml-2 h-4 w-4 transition-transform ${showFilters ? "rotate-180" : ""}`}
                      />
                    </Button>
                    <p className="text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {filteredCourses.length}
                      </span>{" "}
                      courses found
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="icon"
                      onClick={() => setViewMode("grid")}
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="icon"
                      onClick={() => setViewMode("list")}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Mobile Filters */}
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="lg:hidden mb-6 p-4 rounded-lg border bg-card"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2 text-sm">Category</h4>
                        <select
                          value={selectedCategory || ""}
                          onChange={(e) =>
                            setSelectedCategory(e.target.value || null)
                          }
                          className="w-full p-2 rounded-lg border bg-background"
                        >
                          <option value="">All Categories</option>
                          {CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2 text-sm">Level</h4>
                        <select
                          value={selectedLevel || ""}
                          onChange={(e) =>
                            setSelectedLevel(e.target.value || null)
                          }
                          className="w-full p-2 rounded-lg border bg-background"
                        >
                          <option value="">All Levels</option>
                          {LEVELS.map((lvl) => (
                            <option key={lvl.id} value={lvl.id}>
                              {lvl.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Courses */}
                {isLoading ? (
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="space-y-3">
                        <Skeleton className="aspect-video rounded-lg" />
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-1/3" />
                      </div>
                    ))}
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <BookOpen className="h-12 w-12 mx-auto text-destructive mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                      Error loading courses
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {error.message ||
                        "Something went wrong. Please try again."}
                    </p>
                  </div>
                ) : filteredCourses.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                      No courses found
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Try adjusting your search or filter criteria.
                    </p>
                    <Button onClick={clearFilters}>Clear Filters</Button>
                  </div>
                ) : viewMode === "grid" ? (
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
                  >
                    {filteredCourses.map((course) => (
                      <motion.div key={course.id} variants={staggerItem}>
                        <AnimatedCard>
                          <Link
                            to="/courses/$courseId"
                            params={{ courseId: course.id }}
                          >
                            <div className="group cursor-pointer">
                              <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                                <img
                                  src={
                                    course.thumbnailUrl ||
                                    "/placeholder-course.jpg"
                                  }
                                  alt={course.title}
                                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <div className="h-12 w-12 rounded-full bg-white/90 flex items-center justify-center">
                                    <Play className="h-6 w-6 text-indigo-600 ml-1" />
                                  </div>
                                </div>
                                {(course.enrollmentCount ?? 0) > 100 && (
                                  <Badge className="absolute top-2 left-2 bg-amber-500">
                                    Popular
                                  </Badge>
                                )}
                              </div>
                              <h3 className="font-semibold line-clamp-2 group-hover:text-indigo-600 transition-colors mb-1">
                                {course.title}
                              </h3>
                              <p className="text-sm text-muted-foreground mb-2">
                                {course.teacherName || "Unknown Instructor"}
                              </p>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                  <span className="font-medium text-sm">
                                    {course.ratingAvg?.toFixed(1) || "N/A"}
                                  </span>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  ({course.ratingCount ?? 0} reviews)
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                                <span className="flex items-center gap-1">
                                  <Users className="h-3.5 w-3.5" />
                                  {(
                                    course.enrollmentCount ?? 0
                                  ).toLocaleString()}{" "}
                                  students
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {
                                    LEVELS.find((l) => l.id === course.level)
                                      ?.label
                                  }
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                  <span className="text-lg font-bold">
                                    {course.price
                                      ? formatPrice(course.price)
                                      : "Free"}
                                  </span>
                                </div>
                                {/* Action button based on enrollment status */}
                                <div className="mt-3">
                                  {enrolledCourseIds.has(course.id) ? (
                                    <Button
                                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                                      size="sm"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        navigate({
                                          to: "/student/courses/$courseId",
                                          params: { courseId: course.id },
                                        });
                                      }}
                                    >
                                      <Play className="w-4 h-4 mr-2" />
                                      View Course
                                    </Button>
                                  ) : isInCart(course.id) ? (
                                    <Button
                                      className="w-full"
                                      size="sm"
                                      variant="outline"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        navigate({ to: "/cart" });
                                      }}
                                    >
                                      <ShoppingCart className="w-4 h-4 mr-2" />
                                      In Cart
                                    </Button>
                                  ) : (
                                    <Button
                                      className="w-full"
                                      size="sm"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        addToCart(course);
                                      }}
                                    >
                                      <ShoppingCart className="w-4 h-4 mr-2" />
                                      Add to Cart
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </Link>
                          </AnimatedCard>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="space-y-4"
                  >
                    {filteredCourses.map((course) => (
                      <motion.div key={course.id} variants={staggerItem}>
                        <Link
                          to="/courses/$courseId"
                          params={{ courseId: course.id }}
                        >
                          <Card className="group hover:shadow-lg transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex gap-4">
                                <div className="relative w-48 shrink-0 aspect-video rounded-lg overflow-hidden">
                                  <img
                                    src={
                                      course.thumbnailUrl ||
                                      "/placeholder-course.jpg"
                                    }
                                    alt={course.title}
                                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                                  />
                                  {(course.enrollmentCount ?? 0) > 100 && (
                                    <Badge className="absolute top-2 left-2 bg-amber-500 text-xs">
                                      Popular
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-lg group-hover:text-indigo-600 transition-colors mb-1">
                                    {course.title}
                                  </h3>
                                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                    {course.description}
                                  </p>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {course.teacherName || "Unknown Instructor"}
                                  </p>
                                  <div className="flex items-center gap-4 text-sm">
                                    <div className="flex items-center gap-1">
                                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                      <span className="font-medium">
                                        {course.ratingAvg?.toFixed(1) || "N/A"}
                                      </span>
                                      <span className="text-muted-foreground">
                                        ({course.ratingCount ?? 0})
                                      </span>
                                    </div>
                                    <span className="flex items-center gap-1 text-muted-foreground">
                                      <Users className="h-4 w-4" />
                                      {(
                                        course.enrollmentCount ?? 0
                                      ).toLocaleString()}
                                    </span>
                                    <Badge variant="outline">
                                      {
                                        LEVELS.find(
                                          (l) => l.id === course.level
                                        )?.label
                                      }
                                    </Badge>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <div className="text-xl font-bold mb-2">
                                      {course.price
                                        ? formatPrice(course.price)
                                        : "Free"}
                                    </div>
                                    {enrolledCourseIds.has(course.id) ? (
                                      <Button
                                        className="bg-emerald-600 hover:bg-emerald-700"
                                        size="sm"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          navigate({
                                            to: "/student/courses/$courseId",
                                            params: { courseId: course.id },
                                          });
                                        }}
                                      >
                                        <Play className="w-4 h-4 mr-2" />
                                        View Course
                                      </Button>
                                    ) : isInCart(course.id) ? (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          navigate({ to: "/cart" });
                                        }}
                                      >
                                        <ShoppingCart className="w-4 h-4 mr-2" />
                                        In Cart
                                      </Button>
                                    ) : (
                                      <Button
                                        size="sm"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          addToCart(course);
                                        }}
                                      >
                                        <ShoppingCart className="w-4 h-4 mr-2" />
                                        Add to Cart
                                      </Button>
                                    )}
                                  </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
