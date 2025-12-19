import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { History } from 'lucide-react'

export default function ProjectVersioningPage() {
  return (
    <div className="p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Project Version History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center space-y-4 rounded-md border border-dashed p-12 text-center">
            <History className="h-12 w-12 text-muted-foreground" />
            <h3 className="text-xl font-semibold">No versions saved yet</h3>
            <p className="text-muted-foreground">
              Previous versions of your project prompts will appear here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
