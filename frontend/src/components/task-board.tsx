"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { api, type Task } from "@/lib/api";
import { TaskDialog } from "./task-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const STATUS_CONFIG = {
  todo: { label: "To Do", color: "bg-slate-500", badgeVariant: "secondary" as const },
  in_progress: { label: "In Progress", color: "bg-blue-500", badgeVariant: "default" as const },
  done: { label: "Done", color: "bg-emerald-500", badgeVariant: "outline" as const },
};

const PRIORITY_COLORS = {
  low: "text-slate-500",
  medium: "text-amber-500",
  high: "text-red-500",
};

export function TaskBoard() {
  const { user, token, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const loadTasks = useCallback(async () => {
    if (!token) return;
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (filter !== "all") params.status = filter;
    const data = await api.getTasks(token, params);
    setTasks(data);
  }, [token, search, filter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleSave(data: Partial<Task>) {
    if (!token) return;
    if (editingTask) {
      await api.updateTask(token, editingTask.id, data);
    } else {
      await api.createTask(token, data);
    }
    await loadTasks();
  }

  async function handleDelete(id: number) {
    if (!token) return;
    await api.deleteTask(token, id);
    await loadTasks();
  }

  async function handleStatusChange(task: Task, status: Task["status"]) {
    if (!token) return;
    await api.updateTask(token, task.id, { status });
    await loadTasks();
  }

  const columns = (["todo", "in_progress", "done"] as const).map((status) => ({
    status,
    ...STATUS_CONFIG[status],
    tasks: tasks.filter((t) => t.status === status),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              T
            </div>
            <h1 className="text-xl font-bold tracking-tight">TaskFlow</h1>
          </div>
          <div className="flex items-center gap-4">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs bg-primary/10">
                {user?.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground hidden sm:inline">{user?.name}</span>
            <Button variant="ghost" size="sm" onClick={logout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Tasks</h2>
            <p className="text-muted-foreground text-sm mt-1">
              {tasks.length} task{tasks.length !== 1 ? "s" : ""} total
            </p>
          </div>
          <Button
            onClick={() => { setEditingTask(null); setDialogOpen(true); }}
            className="shadow-md"
          >
            + New Task
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:max-w-xs"
          />
          <div className="flex gap-2">
            {["all", "todo", "in_progress", "done"].map((f) => (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All" : STATUS_CONFIG[f as keyof typeof STATUS_CONFIG].label}
              </Button>
            ))}
          </div>
        </div>

        <Separator className="mb-6" />

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((col) => (
            <div key={col.status} className="space-y-3">
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-3 h-3 rounded-full ${col.color}`} />
                <h3 className="font-semibold">{col.label}</h3>
                <Badge variant="secondary" className="ml-auto text-xs">
                  {col.tasks.length}
                </Badge>
              </div>

              {col.tasks.length === 0 && (
                <div className="rounded-xl border-2 border-dashed p-8 text-center text-muted-foreground text-sm">
                  No tasks
                </div>
              )}

              {col.tasks.map((task) => (
                <Card
                  key={task.id}
                  className="shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
                >
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-sm font-medium leading-snug">
                        {task.title}
                      </CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center rounded-md text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                        >
                          ...
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => { setEditingTask(task); setDialogOpen(true); }}
                          >
                            Edit
                          </DropdownMenuItem>
                          {task.status !== "todo" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(task, "todo")}>
                              Move to To Do
                            </DropdownMenuItem>
                          )}
                          {task.status !== "in_progress" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(task, "in_progress")}>
                              Move to In Progress
                            </DropdownMenuItem>
                          )}
                          {task.status !== "done" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(task, "done")}>
                              Mark Done
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(task.id)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    {task.description && (
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                      </span>
                      {task.due_date && (
                        <span className="text-xs text-muted-foreground ml-auto">
                          {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ))}
        </div>
      </div>

      <TaskDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditingTask(null); }}
        onSave={handleSave}
        task={editingTask}
      />
    </div>
  );
}
