"use client";

import { useAuth } from "@/lib/auth-context";
import { AuthForm } from "@/components/auth-form";
import { TaskBoard } from "@/components/task-board";

export default function Home() {
  const { user } = useAuth();

  if (!user) return <AuthForm />;
  return <TaskBoard />;
}
