import * as React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { cardHover, fadeSlideUp } from "@/utils/animationVariants";

interface AnimatedCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function AnimatedCard({
  children,
  className,
  hover = true,
  ...props
}: AnimatedCardProps) {
  const hoverProps = hover
    ? { whileHover: "hover" as const, whileTap: "tap" as const }
    : {};

  return (
    <motion.div
      variants={hover ? cardHover : fadeSlideUp}
      initial="initial"
      animate="animate"
      {...hoverProps}
      className={cn(
        "bg-card text-card-foreground rounded-xl border p-6 shadow-sm transition-colors",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
