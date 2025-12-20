'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

interface CodeViewerProps {
  backendCode: string
  frontendCode: string
  backendTitle?: string
  frontendTitle?: string
}

export function CodeViewer({ backendCode, frontendCode, backendTitle = 'Backend', frontendTitle = 'Frontend' }: CodeViewerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Generated Files</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="backend" className="w-full">
          <TabsList>
            <TabsTrigger value="backend">{backendTitle}</TabsTrigger>
            <TabsTrigger value="frontend">{frontendTitle}</TabsTrigger>
          </TabsList>
          <TabsContent value="backend">
            <div className="h-[500px] overflow-auto rounded-md border bg-secondary/20 p-4">
              <pre className="font-code text-sm text-foreground">
                <code>{backendCode}</code>
              </pre>
            </div>
          </TabsContent>
          <TabsContent value="frontend">
            <div className="h-[500px] overflow-auto rounded-md border bg-secondary/20 p-4">
              <pre className="font-code text-sm text-foreground">
                <code>{frontendCode}</code>
              </pre>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
