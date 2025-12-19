'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase/auth/use-user';
import { getProjects } from '@/lib/projects';
import type { Project } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loader2 } from 'lucide-react';

export default function ProjectsPage() {
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && !authLoading) {
      getProjects(user.uid)
        .then((fetchedProjects) => {
          setProjects(fetchedProjects);
          setError(null);
        })
        .catch((err) => {
          console.error('Error fetching projects:', err);
          setError('Failed to load projects. Please try again.');
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (!user && !authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Please log in to view your projects.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">My Projects</h1>
        <Button asChild>
          <Link href="/dashboard">Create New Project</Link>
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-md border border-destructive p-4">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {projects.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <CardTitle className="truncate text-xl">
                  {project.prompt}
                </CardTitle>
                <CardDescription>
                  Created on {new Date(project.createdAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/dashboard/projects/${project.id}`}>
                    View Details <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center space-y-4 rounded-md border border-dashed p-12 text-center">
          <h3 className="text-xl font-semibold">No projects yet</h3>
          <p className="text-muted-foreground">
            Get started by creating your first service.
          </p>
          <Button asChild>
            <Link href="/dashboard">Generate a Service</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
