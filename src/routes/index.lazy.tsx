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
} from "lucide-react";
import { PublicLayout } from "@/components/layouts/PublicLayout";

export const Route = createLazyFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <PublicLayout>
      <div className="bg-linear-to-b from-background to-secondary/20">

        {/* ---------------------- HERO SECTION ---------------------- */}
        <section className="relative pt-16 pb-20 px-4 overflow-hidden">

          {/* Background bubbles */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-20 left-1/4 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
            <div className="absolute top-40 right-1/4 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
          </div>

          {/* ⭐ TOP RIGHT BROWSE COURSES BUTTON */}
          <div className="absolute right-6 top-6">
            <a
              href="/courses"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Browse Courses
            </a>
          </div>

          <div className="container mx-auto text-center">

            <motion.div variants={heroHeadline} initial="initial" animate="animate" className="mb-4">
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

            {/* ⭐ MAIN BUTTONS (SIGN UP — BROWSE COURSES — SIGN IN) */}
            <motion.div
              variants={heroSubtitle}
              initial="initial"
              animate="animate"
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
             

              {/* BROWSE COURSES */}
              <Button
                size="xl"
                className="bg-green-600 hover:bg-green-700 text-white"
                asChild
              >
                <a href="/courses" className="gap-2">
                  Browse Courses
                </a>
              </Button>

              
            </motion.div>

         {/* STATISTICS */}
<motion.div
  variants={staggerContainer}
  initial="initial"
  animate="animate"
  className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0"
>
  {[
    { value: "10K+", label: "Students" },
    { value: "500+", label: "Courses" },
    { value: "50+", label: "Instructors" },
    { value: "4.9", label: "Average Rating" },
  ].map((stat, index) => (
    <motion.div
      key={stat.label}
      variants={staggerItem}
      className={`
        text-center py-4 
        ${index !== 0 ? "md:border-l" : ""} 
        ${index !== 3 ? "md:border-r" : ""} 
        border-gray-200
      `}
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

        {/* ---------------------- FEATURES SECTION ---------------------- */}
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
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------- CTA ---------------------- */}
        <section className="py-20 px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="container mx-auto"
          >
            <div className="relative rounded-3xl bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 p-12 text-center text-white overflow-hidden">

              <div className="relative z-10">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Ready to start learning?
                </h2>

                <p className="text-white/80 mb-8 max-w-xl mx-auto">
                  Join thousands of students improving their skills every day!
                </p>

                <Button size="xl" variant="secondary" asChild>
                  <a href="/signup" className="gap-2">
                    Sign Up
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

/* ---------------------- FEATURES CONTENT ---------------------- */
const features = [
  {
    title: "Interactive Courses",
    description: "HD videos, PDFs, and practical exercises for comprehensive learning.",
    icon: BookOpen,
  },
  {
    title: "Quizzes & Assessments",
    description: "Test your knowledge with interactive quizzes and get instant feedback.",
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

/* ---------------------- TESTIMONIALS CONTENT ---------------------- */
const testimonials = [
  {
    name: "Rayen Aisaa",
    role: "Computer Science Student",
    content:
      "Softy Education transformed the way I learn. The courses are excellent and the progress tracking keeps me motivated.",
    rating: 5,
  },
  {
    name: "Zeineb Samchi",
    role: "Web Developer",
    content:
      "I was able to switch careers thanks to the programming courses. The quality is outstanding and the certificates are recognized.",
    rating: 5,
  },
  {
    name: "Siwar Saidi",
    role: "Project Manager",
    content:
      "Perfect for continuous learning. The quizzes really help solidify the knowledge.",
    rating: 4,
  },
];
