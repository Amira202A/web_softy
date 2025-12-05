import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  heroHeadline,
  heroSubtitle,
  staggerContainer,
  staggerItem,
} from "@/utils/animationVariants";
import {
  BookOpen,
  GraduationCap,
  Award,
  Users,
  Play,
  ChevronRight,
  Star,
  CheckCircle,
  Briefcase,
} from "lucide-react";
import { PublicLayout } from "@/components/layouts/PublicLayout";

export const Route = createLazyFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <PublicLayout>
      <div className="bg-linear-to-b from-background to-secondary/20">
        {/* Hero Section */}
        <section className="relative pt-16 pb-20 px-4 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-20 left-1/4 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
            <div className="absolute top-40 right-1/4 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
          </div>

          <div className="container mx-auto text-center">
            <motion.div
              variants={heroHeadline}
              initial="initial"
              animate="animate"
              className="mb-4"
            >
              <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                ✨ Modern Learning Platform
              </span>
            </motion.div>

            <motion.h1
              variants={heroHeadline}
              initial="initial"
              animate="animate"
              className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
            >
              Learn without limits,{" "}
              <span className="bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                grow without boundaries
              </span>
            </motion.h1>

            <motion.p
              variants={heroSubtitle}
              initial="initial"
              animate="animate"
              className="mx-auto max-w-2xl text-lg md:text-xl text-muted-foreground mb-8"
            >
              Discover a modern learning platform with interactive courses,
              engaging quizzes, and personalized progress tracking.
            </motion.p>

            <motion.div
              variants={heroSubtitle}
              initial="initial"
              animate="animate"
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button size="xl" variant="gradient" asChild>
                <a href="/signup" className="gap-2">
                  Get Started Free
                  <ChevronRight className="h-5 w-5" />
                </a>
              </Button>
              <Button size="xl" variant="outline" asChild>
                <a href="/login" className="gap-2">
                  <Play className="h-5 w-5" />
                  Sign In
                </a>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {[
                { value: "10K+", label: "Students" },
                { value: "500+", label: "Courses" },
                { value: "50+", label: "Instructors" },
                { value: "4.9", label: "Average Rating" },
              ].map((stat) => (
                <motion.div
                  key={stat.label}
                  variants={staggerItem}
                  className="text-center"
                >
                  <p className="text-3xl md:text-4xl font-bold bg-linear-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-4">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Everything you need to{" "}
                <span className="bg-linear-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                  succeed
                </span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our platform offers powerful tools for students and instructors
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className="group rounded-2xl border bg-card p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-linear-to-r from-indigo-500 to-purple-500">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-20 px-4 bg-secondary/30">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                What our{" "}
                <span className="bg-linear-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                  students say
                </span>
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < testimonial.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-linear-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white font-medium">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Become a Teacher Section */}
        <section className="py-20 px-4 bg-linear-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/30 dark:to-cyan-950/30">
          <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-4 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300 mb-4">
                  <Briefcase className="h-4 w-4" />
                  Become an Instructor
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Share your expertise,{" "}
                  <span className="bg-linear-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                    inspire thousands of students
                  </span>
                </h2>
                <p className="text-muted-foreground mb-6">
                  Join our community of instructors and create courses that
                  transform lives. Earn income by sharing your knowledge with
                  students from around the world.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    "Create and publish courses easily",
                    "Keep 70% of your course revenue",
                    "Access advanced analytics tools",
                    "Dedicated instructor support",
                  ].map((benefit) => (
                    <li key={benefit} className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                        <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span className="text-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    size="lg"
                    className="bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                    asChild
                  >
                    <a href="/signup?role=teacher" className="gap-2">
                      Become an Instructor
                      <ChevronRight className="h-5 w-5" />
                    </a>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-emerald-200 hover:bg-emerald-50 dark:border-emerald-800 dark:hover:bg-emerald-950/50"
                    asChild
                  >
                    <a href="/login">Sign In</a>
                  </Button>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-white dark:bg-card p-6 shadow-lg border">
                      <div className="h-12 w-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mb-4">
                        <Users className="h-6 w-6 text-emerald-600" />
                      </div>
                      <p className="text-3xl font-bold text-foreground">50+</p>
                      <p className="text-sm text-muted-foreground">
                        Active Instructors
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white dark:bg-card p-6 shadow-lg border">
                      <div className="h-12 w-12 rounded-xl bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center mb-4">
                        <BookOpen className="h-6 w-6 text-teal-600" />
                      </div>
                      <p className="text-3xl font-bold text-foreground">500+</p>
                      <p className="text-sm text-muted-foreground">
                        Published Courses
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4 mt-8">
                    <div className="rounded-2xl bg-white dark:bg-card p-6 shadow-lg border">
                      <div className="h-12 w-12 rounded-xl bg-cyan-100 dark:bg-cyan-900/50 flex items-center justify-center mb-4">
                        <GraduationCap className="h-6 w-6 text-cyan-600" />
                      </div>
                      <p className="text-3xl font-bold text-foreground">10K+</p>
                      <p className="text-sm text-muted-foreground">
                        Students Enrolled
                      </p>
                    </div>
                    <div className="rounded-2xl bg-linear-to-br from-emerald-500 to-teal-500 p-6 shadow-lg text-white">
                      <p className="text-lg font-semibold mb-2">Avg. Revenue</p>
                      <p className="text-3xl font-bold">$2,500</p>
                      <p className="text-sm text-white/80">
                        per month / instructor
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="container mx-auto"
          >
            <div className="relative rounded-3xl bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 p-12 text-center text-white overflow-hidden">
              <div className="absolute inset-0 bg-grid-white/10 mask-[linear-gradient(0deg,transparent,white)]" />
              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Ready to start your learning journey?
                </h2>
                <p className="text-white/80 mb-8 max-w-xl mx-auto">
                  Join thousands of students who are transforming their future
                  with Softy Education
                </p>
                <Button size="xl" variant="secondary" asChild>
                  <a href="/signup" className="gap-2">
                    Create Free Account
                    <ChevronRight className="h-5 w-5" />
                  </a>
                </Button>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </PublicLayout>
  );
}

// Data
const features = [
  {
    title: "Interactive Courses",
    description:
      "HD videos, PDFs, and practical exercises for comprehensive learning.",
    icon: BookOpen,
  },
  {
    title: "Quizzes & Assessments",
    description:
      "Test your knowledge with interactive quizzes and get instant feedback.",
    icon: GraduationCap,
  },
  {
    title: "Certificates",
    description: "Earn verifiable certificates upon completing each course.",
    icon: Award,
  },
  {
    title: "Community",
    description: "Connect with instructors and fellow students.",
    icon: Users,
  },
  {
    title: "Progress Tracking",
    description: "Visualize your progress and achieve your goals.",
    icon: CheckCircle,
  },
  {
    title: "Unlimited Access",
    description: "Learn at your own pace, anytime, anywhere.",
    icon: Play,
  },
];

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Computer Science Student",
    content:
      "Softy Education transformed the way I learn. The courses are excellent and the progress tracking keeps me motivated.",
    rating: 5,
  },
  {
    name: "Michael Chen",
    role: "Web Developer",
    content:
      "I was able to switch careers thanks to the programming courses. The quality is outstanding and the certificates are recognized.",
    rating: 5,
  },
  {
    name: "Emily Davis",
    role: "Project Manager",
    content:
      "Perfect for continuous learning. The quizzes really help solidify the knowledge.",
    rating: 4,
  },
];
