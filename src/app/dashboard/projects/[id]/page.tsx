import { getProjectById } from '@/lib/projects'
import { notFound } from 'next/navigation'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Network, Code, FileText, Monitor, Palmtree } from 'lucide-react'
import Image from 'next/image'
import { PlaceHolderImages } from '@/lib/placeholder-images'
import { CodeViewer } from '@/components/project/code-viewer'
import { DownloadButton } from '@/components/project/download-button'

export default async function ProjectPage({
  params,
}: {
  params: { id: string }
}) {
  const project = await getProjectById(params.id)

  if (!project) {
    notFound()
  }

  const uiPreviewImage = PlaceHolderImages.find(img => img.id === 'ui-preview');
  const monitoringImage = PlaceHolderImages.find(img => img.id === 'monitoring-dashboard');

  return (
    <div className="container mx-auto max-w-7xl p-4 md:p-8">
      <div className="mb-6 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div className='flex-1'>
            <h1 className="font-headline text-3xl font-bold">{project.prompt}</h1>
            <p className="text-muted-foreground">
            Generated on {new Date(project.createdAt).toLocaleString()}
            </p>
        </div>
        <DownloadButton project={project} />
      </div>

      <Tabs defaultValue="api" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
          <TabsTrigger value="api"><Network className="mr-2 h-4 w-4"/>API</TabsTrigger>
          <TabsTrigger value="ui"><Palmtree className="mr-2 h-4 w-4"/>UI</TabsTrigger>
          <TabsTrigger value="files"><Code className="mr-2 h-4 w-4"/>Files</TabsTrigger>
          <TabsTrigger value="monitoring"><Monitor className="mr-2 h-4 w-4"/>Monitoring</TabsTrigger>
          <TabsTrigger value="docs"><FileText className="mr-2 h-4 w-4"/>Docs</TabsTrigger>
        </TabsList>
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
        <TabsContent value="ui">
          <Card>
            <CardHeader>
              <CardTitle>UI Preview</CardTitle>
            </CardHeader>
            <CardContent>
                {uiPreviewImage && (
                    <Image
                        src={uiPreviewImage.imageUrl}
                        alt={uiPreviewImage.description}
                        width={1200}
                        height={800}
                        className="rounded-md border"
                        data-ai-hint={uiPreviewImage.imageHint}
                    />
                )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="files">
            <CodeViewer 
                backendCode={project.backendCode} 
                frontendCode={project.frontendCode}
            />
        </TabsContent>
        <TabsContent value="monitoring">
          <Card>
            <CardHeader>
              <CardTitle>Monitoring Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              {monitoringImage && (
                    <Image
                        src={monitoringImage.imageUrl}
                        alt={monitoringImage.description}
                        width={1200}
                        height={800}
                        className="rounded-md border"
                        data-ai-hint={monitoringImage.imageHint}
                    />
                )}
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
      </Tabs>
    </div>
  )
}
