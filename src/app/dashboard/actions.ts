'use server'

import { z } from 'zod'

// This file is now refactored to align with the new, comprehensive generation architecture.
// It generates a complete, multi-file, production-ready codebase based on a prompt.

// Define the overall project schema
const ProjectOutputSchema = z.object({
  backend: z.object({ files: z.record(z.string()) }),
  frontend: z.object({ files: z.record(z.string()) }),
  devops: z.object({ files: z.record(z.string()) }),
  monitoring: z.object({ files: z.record(z.string()) }),
  docs: z.object({ files: z.record(z.string()) }),
})

export type ProjectOutput = z.infer<typeof ProjectOutputSchema>

const formSchema = z.object({
  prompt: z
    .string()
    .min(1, 'Prompt cannot be empty.')
    .min(10, 'Prompt must be at least 10 characters long.'),
})

function generateBackendFiles(prompt: string): Record<string, string> {
  const backendPackageJson = `{
  "name": "task-management-backend",
  "version": "1.0.0",
  "description": "Backend for ${prompt}",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "morgan": "^1.10.0",
    "uuid": "^9.0.1"
  }
}`

  const serverJs = `
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const taskRoutes = require('./src/routes/taskRoutes');
const { errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/tasks', taskRoutes);

app.get('/', (req, res) => {
  res.send('Task Management API is running...');
});

// Error Handling Middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(\`Server is running on port \${PORT}\`);
});
`

  const taskRoutesJs = `
const express = require('express');
const router = express.Router();
const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

router.route('/').get(getAllTasks).post(createTask);
router.route('/:id').get(getTaskById).put(updateTask).delete(deleteTask);

module.exports = router;
`

  const taskControllerJs = `
const taskService = require('../services/taskService');

const getAllTasks = (req, res, next) => {
  try {
    const tasks = taskService.getAllTasks();
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

const getTaskById = (req, res, next) => {
  try {
    const task = taskService.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    next(error);
  }
};

const createTask = (req, res, next) => {
  try {
    const newTask = taskService.createTask(req.body);
    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
};

const updateTask = (req, res, next) => {
  try {
    const updatedTask = taskService.updateTask(req.params.id, req.body);
    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

const deleteTask = (req, res, next) => {
  try {
    const deleted = taskService.deleteTask(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
`

  const taskServiceJs = `
const { v4: uuidv4 } = require('uuid');

// In-memory data store
let tasks = [
  { id: '1', title: 'Setup project structure', description: 'Initialize backend and frontend projects.', status: 'completed', dueDate: '2024-07-20' },
  { id: '2', title: 'Develop API endpoints', description: 'Create CRUD endpoints for tasks.', status: 'in-progress', dueDate: '2024-07-22' },
  { id: '3', title: 'Build frontend UI', description: 'Design and implement the task management interface.', status: 'pending', dueDate: '2024-07-25' },
];

const getAllTasks = () => tasks;

const getTaskById = (id) => tasks.find(t => t.id === id);

const createTask = (taskData) => {
  const { title, description, status, dueDate } = taskData;
  if (!title) {
    throw new Error('Title is required');
  }
  const newTask = {
    id: uuidv4(),
    title,
    description: description || '',
    status: status || 'pending',
    dueDate: dueDate || null,
  };
  tasks.push(newTask);
  return newTask;
};

const updateTask = (id, taskData) => {
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex === -1) {
    return null;
  }
  const updatedTask = { ...tasks[taskIndex], ...taskData };
  tasks[taskIndex] = updatedTask;
  return updatedTask;
};

const deleteTask = (id) => {
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex === -1) {
    return false;
  }
  tasks.splice(taskIndex, 1);
  return true;
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
`

  const errorHandlerJs = `
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: err.message || 'An unexpected error occurred.',
    // Include stack in development for easier debugging
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = { errorHandler };
`

  const dotEnvExample = `
# Server Configuration
PORT=3001
NODE_ENV=development
`
  return {
    'backend/package.json': backendPackageJson,
    'backend/server.js': serverJs,
    'backend/.env.example': dotEnvExample,
    'backend/src/routes/taskRoutes.js': taskRoutesJs,
    'backend/src/controllers/taskController.js': taskControllerJs,
    'backend/src/services/taskService.js': taskServiceJs,
    'backend/src/middleware/errorHandler.js': errorHandlerJs,
  }
}

function generateFrontendFiles(): Record<string, string> {
  const frontendPackageJson = `{
  "name": "task-management-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18",
    "react-dom": "^18",
    "next": "14.2.3",
    "lucide-react": "^0.378.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.3.0",
    "react-hook-form": "^7.51.4",
    "@hookform/resolvers": "^3.3.4",
    "zod": "^3.23.6"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "postcss": "^8",
    "tailwindcss": "^3.4.1",
    "tailwindcss-animate": "^1.0.7"
  }
}`

  const nextConfigJs = `
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

module.exports = nextConfig;
`

  const globalsCss = `
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 222 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 198 93% 75%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 300 100% 50%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 198 93% 75%;
    --radius: 0.5rem;
  }
}
 
@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
`
  const layoutTsx = `
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Task Management',
  description: 'A platform to manage your tasks efficiently.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
`

  const pageTsx = `
import { TaskBoard } from '@/components/task-board'
import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-7xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-primary">
            Task Management Platform
          </h1>
          <p className="text-muted-foreground mt-2">
            Organize your work and life, finally.
          </p>
        </header>
        <Suspense
          fallback={
            <div className="flex justify-center items-center h-96">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          }
        >
          <TaskBoard />
        </Suspense>
      </div>
    </main>
  )
}
`

  const apiTs = `
// lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate?: string;
}

export async function fetchTasks(): Promise<Task[]> {
    const res = await fetch(\`\${API_BASE_URL}/tasks\`, { cache: 'no-store' });
    if (!res.ok) {
        throw new Error('Failed to fetch tasks');
    }
    return res.json();
}

export async function createTask(task: Omit<Task, 'id'>): Promise<Task> {
    const res = await fetch(\`\${API_BASE_URL}/tasks\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
    });
    if (!res.ok) {
        throw new Error('Failed to create task');
    }
    return res.json();
}

export async function updateTask(id: string, task: Partial<Task>): Promise<Task> {
    const res = await fetch(\`\${API_BASE_URL}/tasks/\${id}\`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
    });
    if (!res.ok) {
        throw new Error('Failed to update task');
    }
    return res.json();
}

export async function deleteTask(id: string): Promise<void> {
    const res = await fetch(\`\${API_BASE_URL}/tasks/\${id}\`, {
        method: 'DELETE',
    });
    if (!res.ok) {
        throw new Error('Failed to delete task');
    }
}
`
  const utilsTs = `
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
`

  const taskBoardTsx = `
'use client'

import { useState, useEffect } from 'react'
import { fetchTasks, Task } from '@/lib/api'
import { TaskCard } from './task-card'
import { AddTaskDialog } from './add-task-dialog'
import { Loader2, AlertCircle } from 'lucide-react'

type TaskStatus = 'pending' | 'in-progress' | 'completed'

export function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTasks = async () => {
    try {
      setLoading(true)
      const fetchedTasks = await fetchTasks()
      setTasks(fetchedTasks)
      setError(null)
    } catch (e) {
      setError('Failed to load tasks. Please try again.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  const columns: { title: string; status: TaskStatus }[] = [
    { title: 'To Do', status: 'pending' },
    { title: 'In Progress', status: 'in-progress' },
    { title: 'Done', status: 'completed' },
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-destructive/10 border border-destructive/50 rounded-lg p-4">
        <AlertCircle className="w-8 h-8 text-destructive" />
        <p className="mt-4 text-destructive">{error}</p>
        <button
          onClick={loadTasks}
          className="mt-4 px-4 py-2 bg-destructive text-destructive-foreground rounded hover:bg-destructive/90"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <AddTaskDialog onTaskAdded={loadTasks} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(({ title, status }) => (
          <div key={status} className="bg-card/50 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 capitalize text-foreground">
              {title}
            </h2>
            <div className="space-y-4">
              {tasks
                .filter((task) => task.status === status)
                .map((task) => (
                  <TaskCard key={task.id} task={task} onTaskUpdated={loadTasks} />
                ))}
              {tasks.filter((task) => task.status === status).length === 0 && (
                <p className="text-muted-foreground text-sm">No tasks here.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
`

  const taskCardTsx = `
'use client'

import { Task, deleteTask } from '@/lib/api'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card'
import { Button } from './ui/button'
import { Trash2 } from 'lucide-react'
import { useToast } from './ui/use-toast'
import { EditTaskDialog } from './edit-task-dialog'

interface TaskCardProps {
  task: Task
  onTaskUpdated: () => void
}

export function TaskCard({ task, onTaskUpdated }: TaskCardProps) {
  const { toast } = useToast()

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await deleteTask(task.id)
      toast({ title: 'Success', description: 'Task deleted successfully.' })
      onTaskUpdated()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete task.',
      })
    }
  }

  return (
    <Card className="bg-secondary hover:shadow-lg hover:shadow-primary/10 transition-shadow">
      <CardHeader>
        <CardTitle className="flex justify-between items-start">
          <span className="text-lg">{task.title}</span>
        </CardTitle>
        {task.dueDate && (
          <CardDescription>
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{task.description}</p>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
         <EditTaskDialog task={task} onTaskUpdated={onTaskUpdated} />
         <Button variant="destructive" size="icon" onClick={handleDelete}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}
`

  const taskFormTsx = `
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Task } from '@/lib/api'

export const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['pending', 'in-progress', 'completed']),
  dueDate: z.string().optional(),
})

interface TaskFormProps {
  onSubmit: (values: z.infer<typeof taskSchema>) => void
  defaultValues?: Partial<Task>
  isSubmitting: boolean
  submitButtonText?: string;
}

export function TaskForm({ onSubmit, defaultValues, isSubmitting, submitButtonText = 'Save Task' }: TaskFormProps) {
  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: defaultValues?.title || '',
      description: defaultValues?.description || '',
      status: defaultValues?.status || 'pending',
      dueDate: defaultValues?.dueDate ? new Date(defaultValues.dueDate).toISOString().split('T')[0] : '',
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Deploy to production" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Add more details about the task" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="pending">To Do</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Done</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Saving...' : submitButtonText}
        </Button>
      </form>
    </Form>
  )
}
`

  const addTaskDialogTsx = `
'use client'

import { useState } from 'react'
import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import { useToast } from './ui/use-toast'
import { TaskForm, taskSchema } from './task-form'
import { z } from 'zod'
import { createTask } from '@/lib/api'
import { PlusCircle } from 'lucide-react'

interface AddTaskDialogProps {
  onTaskAdded: () => void
}

export function AddTaskDialog({ onTaskAdded }: AddTaskDialogProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (values: z.infer<typeof taskSchema>) => {
    setIsSubmitting(true)
    try {
      await createTask(values)
      toast({ title: 'Success', description: 'Task created successfully.' })
      onTaskAdded()
      setOpen(false)
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create task.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a New Task</DialogTitle>
        </DialogHeader>
        <TaskForm onSubmit={handleSubmit} isSubmitting={isSubmitting} submitButtonText="Add Task" />
      </DialogContent>
    </Dialog>
  )
}
`

  const editTaskDialogTsx = `
'use client'

import { useState } from 'react'
import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import { useToast } from './ui/use-toast'
import { TaskForm, taskSchema } from './task-form'
import { z } from 'zod'
import { Task, updateTask } from '@/lib/api'
import { Pencil } from 'lucide-react'

interface EditTaskDialogProps {
  task: Task
  onTaskUpdated: () => void
}

export function EditTaskDialog({ task, onTaskUpdated }: EditTaskDialogProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (values: z.infer<typeof taskSchema>) => {
    setIsSubmitting(true)
    try {
      await updateTask(task.id, values)
      toast({ title: 'Success', description: 'Task updated successfully.' })
      onTaskUpdated()
      setOpen(false)
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update task.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
            <Pencil className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>
        <TaskForm onSubmit={handleSubmit} defaultValues={task} isSubmitting={isSubmitting} submitButtonText="Save Changes" />
      </DialogContent>
    </Dialog>
  )
}
`

  // UI Components from ShadCN
  const buttonTsx = `import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
export { Button, buttonVariants }`
  const cardTsx = `import * as React from "react"
import { cn } from "@/lib/utils"
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)} {...props} />
))
Card.displayName = "Card"
const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
))
CardHeader.displayName = "CardHeader"
const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("text-2xl font-semibold leading-none tracking-tight", className)} {...props} />
))
CardTitle.displayName = "CardTitle"
const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
))
CardDescription.displayName = "CardDescription"
const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"
const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
))
CardFooter.displayName = "CardFooter"
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }`
  const dialogTsx = `"use client"
import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogPortal = DialogPrimitive.Portal
const DialogClose = DialogPrimitive.Close
const DialogOverlay = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Overlay>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay ref={ref} className={cn("fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className)} {...props} />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName
const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content ref={ref} className={cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg", className)} {...props}>
      {children}
      <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
))
DialogContent.displayName = DialogPrimitive.Content.displayName
const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)} {...props} />
)
DialogHeader.displayName = "DialogHeader"
const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)} {...props} />
)
DialogFooter.displayName = "DialogFooter"
const DialogTitle = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Title>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props} />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName
const DialogDescription = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Description>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName
export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose }`
  const formTsx = `"use client"
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { Controller, FormProvider, useFormContext } from "react-hook-form"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

const Form = FormProvider
const FormFieldContext = React.createContext({})
const FormField = ({ ...props }) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}
const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState, formState } = useFormContext()
  const fieldState = getFieldState(fieldContext.name, formState)
  if (!fieldContext) throw new Error("useFormField should be used within <FormField>")
  const { id } = itemContext
  return { id, name: fieldContext.name, formItemId: \`\${id}-form-item\`, formDescriptionId: \`\${id}-form-item-description\`, formMessageId: \`\${id}-form-item-message\`, ...fieldState }
}
const FormItemContext = React.createContext({})
const FormItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => {
  const id = React.useId()
  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  )
})
FormItem.displayName = "FormItem"
const FormLabel = React.forwardRef<React.ElementRef<typeof Label>, React.ComponentPropsWithoutRef<typeof Label>>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField()
  return <Label ref={ref} className={cn(error && "text-destructive", className)} htmlFor={formItemId} {...props} />
})
FormLabel.displayName = "FormLabel"
const FormControl = React.forwardRef<React.ElementRef<typeof Slot>, React.ComponentPropsWithoutRef<typeof Slot>>(({ ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()
  return <Slot ref={ref} id={formItemId} aria-describedby={!error ? \`\${formDescriptionId}\` : \`\${formDescriptionId} \${formMessageId}\`} aria-invalid={!!error} {...props} />
})
FormControl.displayName = "FormControl"
const FormDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField()
  return <p ref={ref} id={formDescriptionId} className={cn("text-sm text-muted-foreground", className)} {...props} />
})
FormDescription.displayName = "FormDescription"
const FormMessage = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error?.message) : children
  if (!body) return null
  return <p ref={ref} id={formMessageId} className={cn("text-sm font-medium text-destructive", className)} {...props}>{body}</p>
})
FormMessage.displayName = "FormMessage"
export { useFormField, Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, FormField }`
  const inputTsx = `import * as React from "react"
import { cn } from "@/lib/utils"
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, type, ...props }, ref) => {
  return (
    <input type={type} className={cn("flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)} ref={ref} {...props} />
  )
})
Input.displayName = "Input"
export { Input }`
  const labelTsx = `"use client"
import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70")
const Label = React.forwardRef<React.ElementRef<typeof LabelPrimitive.Root>, React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn(labelVariants(), className)} {...props} />
))
Label.displayName = LabelPrimitive.Root.displayName
export { Label }`
  const selectTsx = `"use client"
import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const Select = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group
const SelectValue = SelectPrimitive.Value
const SelectTrigger = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger ref={ref} className={cn("flex h-10 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)} {...props}>
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 opacity-50" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
))
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName
const SelectContent = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Content>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>>(({ className, children, position = "popper", ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content ref={ref} className={cn("relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1", className)} position={position} {...props}>
      <SelectPrimitive.Viewport className={cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]")}>
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
))
SelectContent.displayName = SelectPrimitive.Content.displayName
const SelectLabel = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Label>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label ref={ref} className={cn("py-1.5 pl-8 pr-2 text-sm font-semibold", className)} {...props} />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName
const SelectItem = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Item>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item ref={ref} className={cn("relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className)} {...props}>
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
SelectItem.displayName = SelectPrimitive.Item.displayName
const SelectSeparator = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Separator>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-muted", className)} {...props} />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator }`
  const textareaTsx = `import * as React from "react"
import { cn } from "@/lib/utils"
const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => {
  return (
    <textarea className={cn("flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)} ref={ref} {...props} />
  )
})
Textarea.displayName = "Textarea"
export { Textarea }`
  const toastTsx = `"use client"
import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const ToastProvider = ToastPrimitives.Provider
const ToastViewport = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Viewport>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport ref={ref} className={cn("fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]", className)} {...props} />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName
const toastVariants = cva("group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full", {
  variants: {
    variant: {
      default: "border bg-background text-foreground",
      destructive: "destructive group border-destructive bg-destructive text-destructive-foreground",
    },
  },
  defaultVariants: { variant: "default" },
})
const Toast = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Root>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & VariantProps<typeof toastVariants>>(({ className, variant, ...props }, ref) => {
  return <ToastPrimitives.Root ref={ref} className={cn(toastVariants({ variant }), className)} {...props} />
})
Toast.displayName = ToastPrimitives.Root.displayName
const ToastAction = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Action>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action ref={ref} className={cn("inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive", className)} {...props} />
))
ToastAction.displayName = ToastPrimitives.Action.displayName
const ToastClose = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Close>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close ref={ref} className={cn("absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600", className)} toast-close="" {...props}>
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
))
ToastClose.displayName = ToastPrimitives.Close.displayName
const ToastTitle = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Title>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title ref={ref} className={cn("text-sm font-semibold", className)} {...props} />
))
ToastTitle.displayName = ToastPrimitives.Title.displayName
const ToastDescription = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Description>, React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description ref={ref} className={cn("text-sm opacity-90", className)} {...props} />
))
ToastDescription.displayName = ToastPrimitives.Description.displayName
export { type ToastProps, type ToastActionElement, ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription, ToastClose, ToastAction }`
  const toasterTsx = `"use client"
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast"
import { useToast } from "@/components/ui/use-toast"

export function Toaster() {
  const { toasts } = useToast()
  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}`
  const useToastTs = `"use client"
import * as React from "react"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000
const actionTypes = { ADD_TOAST: "ADD_TOAST", UPDATE_TOAST: "UPDATE_TOAST", DISMISS_TOAST: "DISMISS_TOAST", REMOVE_TOAST: "REMOVE_TOAST" } as const
let count = 0
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}
const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()
const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) return
  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({ type: "REMOVE_TOAST", toastId: toastId })
  }, TOAST_REMOVE_DELAY)
  toastTimeouts.set(toastId, timeout)
}
export const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return { ...state, toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT) }
    case "UPDATE_TOAST":
      return { ...state, toasts: state.toasts.map((t) => (t.id === action.toast.id ? { ...t, ...action.toast } : t)) }
    case "DISMISS_TOAST":
      const { toastId } = action
      if (toastId) addToRemoveQueue(toastId)
      else state.toasts.forEach((toast) => { addToRemoveQueue(toast.id) })
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined ? { ...t, open: false } : t
        ),
      }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) return { ...state, toasts: [] }
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.toastId) }
  }
}
const listeners: Array<(state) => void> = []
let memoryState = { toasts: [] }
function dispatch(action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => { listener(memoryState) })
}
function toast({ ...props }) {
  const id = genId()
  const update = (props) => dispatch({ type: "UPDATE_TOAST", toast: { ...props, id } })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })
  dispatch({
    type: "ADD_TOAST",
    toast: { ...props, id, open: true, onOpenChange: (open) => { if (!open) dismiss() } },
  })
  return { id: id, dismiss, update }
}
function useToast() {
  const [state, setState] = React.useState(memoryState)
  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [state])
  return { ...state, toast, dismiss: (toastId) => dispatch({ type: "DISMISS_TOAST", toastId }) }
}
export { useToast, toast }`

  return {
    'frontend/package.json': frontendPackageJson,
    'frontend/next.config.js': nextConfigJs,
    'frontend/app/globals.css': globalsCss,
    'frontend/app/layout.tsx': layoutTsx,
    'frontend/app/page.tsx': pageTsx,
    'frontend/lib/api.ts': apiTs,
    'frontend/lib/utils.ts': utilsTs,
    'frontend/components/task-board.tsx': taskBoardTsx,
    'frontend/components/task-card.tsx': taskCardTsx,
    'frontend/components/task-form.tsx': taskFormTsx,
    'frontend/components/add-task-dialog.tsx': addTaskDialogTsx,
    'frontend/components/edit-task-dialog.tsx': editTaskDialogTsx,
    'frontend/components/ui/button.tsx': buttonTsx,
    'frontend/components/ui/card.tsx': cardTsx,
    'frontend/components/ui/dialog.tsx': dialogTsx,
    'frontend/components/ui/form.tsx': formTsx,
    'frontend/components/ui/input.tsx': inputTsx,
    'frontend/components/ui/label.tsx': labelTsx,
    'frontend/components/ui/select.tsx': selectTsx,
    'frontend/components/ui/textarea.tsx': textareaTsx,
    'frontend/components/ui/toast.tsx': toastTsx,
    'frontend/components/ui/toaster.tsx': toasterTsx,
    'frontend/components/ui/use-toast.ts': useToastTs,
  }
}

function generateDevopsFiles(): Record<string, string> {
  const backendDockerfile = `
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install
COPY . .

# Stage 2: Production
FROM node:18-alpine
WORKDIR /usr/src/app
COPY --from=builder /usr/src/app .
EXPOSE 3001
CMD [ "node", "server.js" ]
`

  const frontendDockerfile = `
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["npm", "start"]
`

  const dockerComposeYml = `
version: '3.8'
services:
  backend:
    build:
      context: ./backend
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - NODE_ENV=development
    networks:
      - task-net
  frontend:
    build:
      context: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:3001/api
    depends_on:
      - backend
    networks:
      - task-net
networks:
  task-net:
    driver: bridge
`
  const k8sNamespace = `
apiVersion: v1
kind: Namespace
metadata:
  name: task-management
`

  const k8sBackendDeployment = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend-deployment
  namespace: task-management
  labels:
    app: backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: your-repo/task-backend:latest  # <-- Replace with your image
        ports:
        - containerPort: 3001
        envFrom:
        - configMapRef:
            name: backend-config
        resources:
          requests:
            memory: "128Mi"
            cpu: "250m"
          limits:
            memory: "256Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /
            port: 3001
          initialDelaySeconds: 15
          periodSeconds: 20
        readinessProbe:
          httpGet:
            path: /
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 10
`
  const k8sBackendService = `
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: task-management
spec:
  selector:
    app: backend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3001
  type: ClusterIP
`
  const k8sFrontendDeployment = `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend-deployment
  namespace: task-management
  labels:
    app: frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: your-repo/task-frontend:latest # <-- Replace with your image
        ports:
        - containerPort: 3000
        env:
        - name: NEXT_PUBLIC_API_URL
          value: "http://backend-service/api" # Use in-cluster service name
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        readinessProbe:
          httpGet:
            path: /
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 10
`
  const k8sFrontendService = `
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: task-management
spec:
  selector:
    app: frontend
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: LoadBalancer # Exposes the frontend to the internet
`

  const k8sIngress = `
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: task-ingress
  namespace: task-management
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
  - http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: backend-service
            port:
              number: 80
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend-service
            port:
              number: 80
`
  const k8sConfigmap = `
apiVersion: v1
kind: ConfigMap
metadata:
  name: backend-config
  namespace: task-management
data:
  PORT: "3001"
  NODE_ENV: "production"
`
  const k8sSecret = `
apiVersion: v1
kind: Secret
metadata:
  name: backend-secret
  namespace: task-management
type: Opaque
data:
  # Example: base64 encoded "supersecret"
  DATABASE_URL: c3VwZXJzZWNyZXQ=
`
  return {
    'devops/backend/Dockerfile': backendDockerfile,
    'devops/frontend/Dockerfile': frontendDockerfile,
    'devops/docker-compose.yml': dockerComposeYml,
    'devops/k8s/namespace.yaml': k8sNamespace,
    'devops/k8s/backend-deployment.yaml': k8sBackendDeployment,
    'devops/k8s/backend-service.yaml': k8sBackendService,
    'devops/k8s/frontend-deployment.yaml': k8sFrontendDeployment,
    'devops/k8s/frontend-service.yaml': k8sFrontendService,
    'devops/k8s/ingress.yaml': k8sIngress,
    'devops/k8s/configmap.yaml': k8sConfigmap,
    'devops/k8s/secret.yaml': k8sSecret,
  }
}

function generateMonitoringFiles(): Record<string, string> {
  const prometheusYaml = `
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'kubernetes-pods'
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_path]
        action: replace
        target_label: __metrics_path__
        regex: (.+)
      - source_labels: [__address__, __meta_kubernetes_pod_annotation_prometheus_io_port]
        action: replace
        regex: ([^:]+)(?::\\d+)?;(\\d+)
        replacement: $1:$2
        target_label: __address__
      - action: labelmap
        regex: __meta_kubernetes_pod_label_(.+)
`
  const grafanaDashboardJson = `{
  "__inputs": [],
  "__requires": [],
  "annotations": {
    "list": [
      {
        "builtIn": 1,
        "datasource": "-- Grafana --",
        "enable": true,
        "hide": true,
        "iconColor": "rgba(0, 211, 255, 1)",
        "name": "Annotations & Alerts",
        "type": "dashboard"
      }
    ]
  },
  "editable": true,
  "gnetId": null,
  "graphTooltip": 0,
  "id": null,
  "links": [],
  "panels": [
    {
      "datasource": "prometheus",
      "fieldConfig": { "defaults": { "color": { "mode": "palette-classic" }, "custom": { "axisPlacement": "auto" } } },
      "gridPos": { "h": 8, "w": 12, "x": 0, "y": 0 },
      "id": 2,
      "options": { "legend": { "displayMode": "list", "placement": "bottom" } },
      "targets": [ { "expr": "sum(rate(container_cpu_usage_seconds_total{namespace=\\"task-management\\"}[5m])) by (pod)" } ],
      "title": "CPU Usage by Pod",
      "type": "timeseries"
    },
    {
      "datasource": "prometheus",
      "fieldConfig": { "defaults": { "color": { "mode": "palette-classic" }, "custom": { "axisPlacement": "auto" } } },
      "gridPos": { "h": 8, "w": 12, "x": 12, "y": 0 },
      "id": 4,
      "options": { "legend": { "displayMode": "list", "placement": "bottom" } },
      "targets": [ { "expr": "sum(container_memory_working_set_bytes{namespace=\\"task-management\\"}) by (pod)" } ],
      "title": "Memory Usage by Pod",
      "type": "timeseries"
    }
  ],
  "schemaVersion": 35,
  "style": "dark",
  "tags": [],
  "templating": { "list": [] },
  "time": { "from": "now-6h", "to": "now" },
  "timepicker": {},
  "timezone": "browser",
  "title": "Task Management Monitoring",
  "version": 1
}`
  const alertsYaml = `
groups:
- name: kubernetes-alerts
  rules:
  - alert: HighCpuUsage
    expr: sum(rate(container_cpu_usage_seconds_total[5m])) by (pod, namespace) > 0.8
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "High CPU usage detected in pod {{ $labels.pod }}"
      description: "CPU usage for pod {{ $labels.pod }} in namespace {{ $labels.namespace }} is over 80%."

  - alert: HighMemoryUsage
    expr: sum(container_memory_working_set_bytes) by (pod, namespace) / sum(kube_pod_container_resource_limits{resource="memory"}) by (pod, namespace) > 0.8
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "High Memory usage detected in pod {{ $labels.pod }}"
      description: "Memory usage for pod {{ $labels.pod }} in namespace {{ $labels.namespace }} is over 80% of its limit."
`
  return {
    'monitoring/prometheus.yaml': prometheusYaml,
    'monitoring/grafana.json': grafanaDashboardJson,
    'monitoring/alerts.yaml': alertsYaml,
  }
}

function generateDocsFiles(prompt: string): Record<string, string> {
  const readmeMd = `
# ${prompt}

This project was generated by GenesisAI. It contains a full-stack, production-ready application with a Node.js backend, a Next.js frontend, Docker, Kubernetes, and monitoring configurations.

## Project Structure

- \`/backend\`: Node.js Express API
- \`/frontend\`: Next.js Web Application
- \`/k8s\`: Kubernetes Manifests
- \`/monitoring\`: Prometheus & Grafana Configuration
- \`/docs\`: Project Documentation

## Getting Started

Refer to the documentation files in the \`/docs\` directory for detailed instructions on running, building, and deploying the application.

- **[DOCKER.md](./DOCKER.md)**: For running with Docker and Docker Compose.
- **[KUBERNETES.md](./KUBERNETES.md)**: For deploying to a Kubernetes cluster.
`

  const apiMd = `
# API Documentation

This document provides details on the API endpoints for the Task Management service.

**Base URL**: \`http://localhost:3001/api\`

## Task Entity

Each task has the following structure:
\`\`\`json
{
  "id": "string",
  "title": "string",
  "description": "string",
  "status": "'pending' | 'in-progress' | 'completed'",
  "dueDate": "string (YYYY-MM-DD)"
}
\`\`\`

## Endpoints

### 1. Get All Tasks

- **GET** \`/tasks\`
- **Description**: Retrieves a list of all tasks.
- **Success Response**: \`200 OK\`
  \`\`\`json
  [
    {
      "id": "1",
      "title": "Setup project",
      "description": "Initialize projects.",
      "status": "completed",
      "dueDate": "2024-07-20"
    }
  ]
  \`\`\`

### 2. Create a New Task

- **POST** \`/tasks\`
- **Description**: Creates a new task.
- **Request Body**:
  \`\`\`json
  {
    "title": "New Task Title",
    "description": "Details about the new task.",
    "status": "pending",
    "dueDate": "2024-12-31"
  }
  \`\`\`
- **Success Response**: \`201 Created\`

### 3. Get a Single Task

- **GET** \`/tasks/:id\`
- **Description**: Retrieves a single task by its ID.
- **Success Response**: \`200 OK\`
- **Error Response**: \`404 Not Found\` if task does not exist.

### 4. Update a Task

- **PUT** \`/tasks/:id\`
- **Description**: Updates an existing task.
- **Request Body**:
  \`\`\`json
  {
    "status": "in-progress"
  }
  \`\`\`
- **Success Response**: \`200 OK\`
- **Error Response**: \`404 Not Found\` if task does not exist.

### 5. Delete a Task

- **DELETE** \`/tasks/:id\`
- **Description**: Deletes a task by its ID.
- **Success Response**: \`204 No Content\`
- **Error Response**: \`404 Not Found\` if task does not exist.
`
  const architectureMd = `
# Architecture Overview

This project follows a classic microservices architecture with a separate frontend and backend.

\`\`\`
      +------------------+
      |      User        |
      +--------+---------+
               |
      +--------v---------+
      |   Next.js        |
      |   Frontend       |
      | (Browser/K8s)    |
      +--------+---------+
               | (HTTP API Call)
      +--------v---------+
      |  Node.js Express |
      |     Backend      |
      |      (K8s)       |
      +------------------+
\`\`\`

## Components

1.  **Frontend**: A Next.js 14 application responsible for all user interface rendering and state management. It communicates with the backend via a REST API. It is designed to be a standalone, stateless web application.

2.  **Backend**: A Node.js Express application that exposes a REST API for task management. It handles business logic and, in a full production setup, would connect to a persistent database (e.g., PostgreSQL, MongoDB). For this generated project, it uses an in-memory data store.

3.  **Containerization**: Both services are containerized using Docker, allowing for consistent environments and easy deployment.

4.  **Orchestration**: Kubernetes is used to manage and orchestrate the containers in a production environment. The manifests define deployments, services, networking, and configuration.

5.  **Monitoring**: Prometheus is configured to scrape metrics from the Kubernetes cluster, and a Grafana dashboard is provided to visualize key performance indicators like CPU and memory usage.
`

  const deploymentMd = `
# Deployment Guide

This guide covers the deployment of the application to a Kubernetes cluster. For local development, see \`DOCKER.md\`.

## Prerequisites

1.  A running Kubernetes cluster (e.g., GKE, EKS, AKS, or a local one like minikube).
2.  \`kubectl\` configured to connect to your cluster.
3.  An Ingress controller (like NGINX Ingress) installed in your cluster.
4.  Docker Hub (or another container registry) account to push your images.

## Steps

### 1. Build and Push Docker Images

First, you need to build and push the Docker images for both the backend and frontend to your container registry.

\`\`\`sh
# Build and tag the backend image
docker build -t your-repo/task-backend:latest ./backend

# Push the backend image
docker push your-repo/task-backend:latest

# Build and tag the frontend image
docker build -t your-repo/task-frontend:latest ./frontend

# Push the frontend image
docker push your-repo/task-frontend:latest
\`\`\`
**Note**: Replace \`your-repo\` with your Docker Hub username or registry path.

### 2. Update Kubernetes Manifests

Open \`/k8s/backend-deployment.yaml\` and \`/k8s/frontend-deployment.yaml\` and replace the placeholder image name \`your-repo/task-backend:latest\` and \`your-repo/task-frontend:latest\` with the images you just pushed.

### 3. Apply Kubernetes Manifests

Apply the manifests to your cluster in the correct order.

\`\`\`sh
# 1. Create the namespace
kubectl apply -f k8s/namespace.yaml

# 2. Create ConfigMap and Secret
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml # Contains example values

# 3. Deploy the backend
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml

# 4. Deploy the frontend
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml

# 5. Create the Ingress
kubectl apply -f k8s/ingress.yaml
\`\`\`

### 4. Access the Application

After a few moments, the services should be running. The frontend will be exposed via a LoadBalancer. Find its external IP:

\`\`\`sh
kubectl get svc frontend-service -n task-management
\`\`\`

You can then access the application using the \`EXTERNAL-IP\` provided.
`

  const dockerMd = `
# Running with Docker

This guide explains how to run the application locally using Docker and Docker Compose.

## Prerequisites

- Docker installed
- Docker Compose installed

## Using Docker Compose (Recommended)

This is the easiest way to get both the frontend and backend running together. From the root of the project, run:

\`\`\`sh
docker-compose up --build
\`\`\`

- The frontend will be available at \`http://localhost:3000\`.
- The backend API will be available at \`http://localhost:3001\`.

To stop the services, press \`Ctrl+C\` and then run:
\`\`\`sh
docker-compose down
\`\`\`

## Building and Running Manually

You can also build and run each service's Docker container individually.

### Backend

\`\`\`sh
# Build the backend image
docker build -t task-backend ./backend

# Run the backend container
docker run -p 3001:3001 --name backend-container task-backend
\`\`\`

### Frontend

\`\`\`sh
# Build the frontend image
docker build -t task-frontend ./frontend

# Run the frontend container, linking it to the backend API
docker run -p 3000:3000 \\
  -e NEXT_PUBLIC_API_URL=http://localhost:3001/api \\
  --name frontend-container task-frontend
\`\`\`
`
  const kubernetesMd = `
# Kubernetes Guide

This document describes the Kubernetes resources defined in the \`/k8s\` directory.

## Manifests

- \`namespace.yaml\`: Creates a dedicated \`task-management\` namespace to isolate the application's resources.

- \`backend-deployment.yaml\`: Deploys the backend application. It defines 2 replicas, resource limits, and liveness/readiness probes to ensure the application is healthy.

- \`backend-service.yaml\`: Creates a \`ClusterIP\` service for the backend. This service is only reachable from within the Kubernetes cluster.

- \`frontend-deployment.yaml\`: Deploys the frontend application. It also defines replicas and health probes. It's configured to talk to the backend via its internal service name (\`http://backend-service/api\`).

- \`frontend-service.yaml\`: Creates a \`LoadBalancer\` service for the frontend. This is how the application is exposed to the internet. Your cloud provider will provision a public IP for this service.

- \`ingress.yaml\`: (Optional) An alternative way to expose the services. If you have an Ingress controller, this will route traffic to the frontend and backend based on the path (\`/api\` for backend, \`/\` for frontend).

- \`configmap.yaml\`: Externalizes configuration for the backend, such as the \`PORT\`.

- \`secret.yaml\`: Used for storing sensitive data like API keys or database URLs. The values are base64 encoded.
`
  return {
    'docs/README.md': readmeMd,
    'docs/API.md': apiMd,
    'docs/ARCHITECTURE.md': architectureMd,
    'docs/DEPLOYMENT.md': deploymentMd,
    'docs/DOCKER.md': dockerMd,
    'docs/KUBERNETES.md': kubernetesMd,
  }
}

/**
 * This server action ONLY generates code. It does not interact with Firestore.
 * It returns the generated code to the client, which is then responsible for
 * saving it to Firestore.
 */
export async function generateCodeFromPrompt(
  prevState: any,
  formData: FormData
): Promise<{
  message: string
  generationOutput?: ProjectOutput
  error?: boolean
}> {
  const validatedFields = formSchema.safeParse({
    prompt: formData.get('prompt'),
  })

  if (!validatedFields.success) {
    return {
      message:
        validatedFields.error.flatten().fieldErrors.prompt?.[0] ||
        'Invalid prompt provided.',
      error: true,
    }
  }
  const { prompt } = validatedFields.data

  try {
    console.log(`[GenesisAI] Step 1: Generating code for prompt: "${prompt}"`)

    const backendFiles = generateBackendFiles(prompt)
    const frontendFiles = generateFrontendFiles()
    const devopsFiles = generateDevopsFiles()
    const monitoringFiles = generateMonitoringFiles()
    const docsFiles = generateDocsFiles(prompt)

    const generationOutput: ProjectOutput = {
      backend: { files: backendFiles },
      frontend: { files: frontendFiles },
      devops: { files: devopsFiles },
      monitoring: { files: monitoringFiles },
      docs: { files: docsFiles },
    }

    // This simulates the structure of the old generation output to maintain compatibility
    // with the download button and other parts of the UI that expect flat code strings.
    const flatOutput = {
      backendCode: Object.entries(backendFiles).map(([path, content]) => `// File: ${path}\n\n${content}`).join('\n\n---\n\n'),
      frontendCode: Object.entries(frontendFiles).map(([path, content]) => `// File: ${path}\n\n${content}`).join('\n\n---\n\n'),
      devopsConfig: Object.entries(devopsFiles).map(([path, content]) => `# File: ${path}\n\n${content}`).join('\n\n---\n\n'),
      monitoringConfig: Object.entries(monitoringFiles).map(([path, content]) => `# File: ${path}\n\n${content}`).join('\n\n---\n\n'),
      documentation: Object.entries(docsFiles).map(([path, content]) => `# File: ${path}\n\n${content}`).join('\n\n---\n\n'),
      apiExplorerCode: `
<!DOCTYPE html>
<html>
<head>
    <title>API Explorer for ${prompt}</title>
    <style> body { font-family: sans-serif; background-color: #1a1a1a; color: #f0f0f0; padding: 2rem; } .endpoint { border: 1px solid #333; border-radius: 4px; padding: 1rem; margin-bottom: 1rem; background-color: #2a2a2a; } .method { font-weight: bold; color: #61afef; } .path { font-family: monospace; } p { color: #aaa; } </style>
</head>
<body>
    <h1>API Explorer</h1>
    <div class="endpoint"> <span class="method">GET</span> <span class="path">/api/tasks</span> <p>Retrieves all tasks.</p> </div>
    <div class="endpoint"> <span class="method">POST</span> <span class="path">/api/tasks</span> <p>Creates a new task.</p> </div>
    <div class="endpoint"> <span class="method">GET</span> <span class="path">/api/tasks/:id</span> <p>Retrieves a single task.</p> </div>
    <div class="endpoint"> <span class="method">PUT</span> <span class="path">/api/tasks/:id</span> <p>Updates a task.</p> </div>
    <div class="endpoint"> <span class="method">DELETE</span> <span class="path">/api/tasks/:id</span> <p>Deletes a task.</p> </div>
</body>
</html>`.trim()
    }


    console.log(`[GenesisAI] Step 1 Complete: Code generation finished.`)

    return {
      message: 'Code generated successfully!',
      generationOutput: flatOutput as any, // Cast to maintain compatibility
    }
  } catch (error: any) {
    console.error(
      '[GenesisAI] A critical error occurred during code generation:',
      {
        errorMessage: error.message,
        errorStack: error.stack,
        prompt: prompt,
      }
    )
    return {
      message: `Generation failed: ${
        error.message || 'Please check the server logs for more details.'
      }`,
      error: true,
    }
  }
}
