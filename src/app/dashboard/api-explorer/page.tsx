import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Network } from 'lucide-react'

export default function ApiExplorerPage() {
  return (
    <div className="p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle>API Explorer</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center space-y-4 rounded-md border border-dashed p-12 text-center">
            <Network className="h-12 w-12 text-muted-foreground" />
            <h3 className="text-xl font-semibold">No API to explore</h3>
            <p className="text-muted-foreground">
              Generate a project to explore its API endpoints here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
