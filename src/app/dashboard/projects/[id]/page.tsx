'use client'

import { useEffect, useState } from 'react'
import { getProjectById } from '@/lib/projects'
import type { Project } from '@/lib/types'
import { notFound, useParams } from 'next/navigation'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Network, Code, FileText, Monitor, Palmtree, AlertCircle, Loader2 } from 'lucide-react'
import { CodeViewer } from '@/components/project/code-viewer'
import { DownloadButton } from '@/components/project/download-button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useAuth } from '@/firebase'

export default function ProjectPage() {
  const params = useParams()
  const { user, loading: authLoading } = useAuth()
  const [project, setProject] = useState<Project | null | undefined>(undefined) // undefined: loading, null: not found
  const [loading, setLoading] = useState(true)
  
  const id = params.id as string

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      // User not logged in, handle accordingly, maybe redirect
      setLoading(false);
      return;
    }
    
    getProjectById(id)
      .then(proj => {
        setProject(proj)
        setLoading(false)
      })
      .catch(err => {
        console.error("Error fetching project:", err)
        setProject(null)
        setLoading(false)
      })
  }, [id, user, authLoading])

  if (loading || authLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (project === undefined || project === null) {
    notFound()
  }

  if (project.status === 'failed') {
    return (
      <div className="container mx-auto max-w-4xl p-4 md:p-8">
        <div className="mb-6">
          <h1 className="font-headline text-3xl font-bold truncate">{project.prompt}</h1>
          <p className="text-muted-foreground">
            Attempted on {new Date(project.createdAt).toLocaleString()}
          </p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Generation Failed</AlertTitle>
          <AlertDescription>
            <p>The service generation could not be completed. Here is the error that occurred:</p>
            <pre className="mt-2 whitespace-pre-wrap rounded-md bg-destructive/20 p-4 font-mono text-sm text-destructive-foreground">
              {project.error || 'An unknown error occurred.'}
            </pre>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  if (project.status === 'pending') {
    return (
      <div className="container mx-auto max-w-4xl p-4 md:p-8">
        <div className="mb-6">
          <h1 className="font-headline text-3xl font-bold truncate">{project.prompt}</h1>
          <p className="text-muted-foreground">
            Generation started on {new Date(project.createdAt).toLocaleString()}
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Generation in Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center p-12">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 animate-pulse rounded-full bg-primary [animation-delay:-0.3s]"></div>
                <div className="h-3 w-3 animate-pulse rounded-full bg-primary [animation-delay:-0.15s]"></div>
                <div className="h-3 w-3 animate-pulse rounded-full bg-primary"></div>
              </div>
              <p className="ml-4 text-muted-foreground">Please wait while your service is being generated...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-7xl p-4 md:p-8">
      <div className="mb-6 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <h1 className="font-headline text-3xl font-bold">{project.prompt}</h1>
          <p className="text-muted-foreground">
            Generated on {new Date(project.createdAt).toLocaleString()}
          </p>
        </div>
        <DownloadButton project={project} />
      </div>

      <Tabs defaultValue="files" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="files"><Code className="mr-2 h-4 w-4" />Files</TabsTrigger>
          <TabsTrigger value="api"><Network className="mr-2 h-4 w-4" />API</TabsTrigger>
          <TabsTrigger value="docs"><FileText className="mr-2 h-4 w-4" />Docs</TabsTrigger>
          <TabsTrigger value="monitoring"><Monitor className="mr-2 h-4 w-4" />More</TabsTrigger>
        </TabsList>

        <TabsContent value="files">
          <CodeViewer
            backendCode={project.backendCode || ''}
            frontendCode={project.frontendCode || ''}
          />
        </TabsContent>

        <TabsContent value="api">
          <Card>
            <CardHeader>
              <CardTitle>Integrated API Explorer</CardTitle>
            </CardHeader>
            <CardContent>
              <iframe
                srcDoc={project.apiExplorerCode}
                className="h-[600px] w-full rounded-md border"
                title="API Explorer"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docs">
          <Card>
            <CardHeader>
              <CardTitle>Generated Documentation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none rounded-md border bg-secondary/20 p-4">
                <pre className="whitespace-pre-wrap font-body text-foreground">
                  {project.documentation}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring">
          <Card>
            <CardHeader>
              <CardTitle>Additional Configurations</CardTitle>
            </CardHeader>
            <CardContent>
              <CodeViewer
                backendCode={project.devopsConfig || ''}
                frontendCode={project.monitoringConfig || ''}
                backendTitle="DevOps Config"
                frontendTitle="Monitoring Config"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
