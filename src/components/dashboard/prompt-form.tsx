'use client'

import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { generateCodeFromPrompt } from '@/app/dashboard/actions'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Loader2, Wand2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/firebase'
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { useFirestore } from '@/firebase'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full">
      {pending ? (
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
      ) : (
        <Wand2 className="mr-2 h-5 w-5" />
      )}
      Generate Service
    </Button>
  )
}

export function PromptForm() {
  const { user } = useAuth()
  const firestore = useFirestore()
  const router = useRouter()
  const { toast } = useToast()

  const [state, formAction, isPending] = useActionState(generateCodeFromPrompt, {
    message: '',
  })

  useEffect(() => {
    if (isPending || !state?.message) return

    const handleGenerationResult = async () => {
      // 1. Handle generation failure
      if (state.error || !state.generationOutput) {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: state.message,
        })
        return
      }

      // 2. Ensure user is logged in
      if (!user) {
        toast({
          variant: 'destructive',
          title: 'Authentication Error',
          description: 'You must be logged in to save a project.',
        })
        return
      }
      
      toast({
        title: 'Code Generated!',
        description: 'Saving project to your account...',
      })

      let projectId: string | null = null
      try {
        // 3. Create initial project document to get an ID
        const projectData = {
          prompt:
            (document.querySelector('[name="prompt"]') as HTMLTextAreaElement)
              ?.value || 'Untitled Project',
          userId: user.uid,
          status: 'pending',
          createdAt: serverTimestamp(),
          error: '',
        }
        const docRef = await addDoc(
          collection(firestore, 'projects'),
          projectData
        )
        projectId = docRef.id

        // 4. Update the document with the generated code
        const { backendCode, frontendCode, documentation } =
          state.generationOutput
          
        const apiExplorerCode = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>API Explorer</title>
            <style>
                body { font-family: sans-serif; background-color: #1a1a1a; color: #f0f0f0; padding: 2rem; }
                .endpoint { border: 1px solid #333; border-radius: 4px; padding: 1rem; margin-bottom: 1rem; background-color: #2a2a2a; }
                .method { font-weight: bold; color: #61afef; }
                .path { font-family: monospace; }
                p { color: #aaa; }
            </style>
        </head>
        <body>
            <h1>API Explorer</h1>
            <div class="endpoint">
                <span class="method">GET</span>
                <span class="path">/api/data</span>
                <p>This is a sample endpoint generated for your project. To see the full implementation, check the generated <code>index.js</code> file.</p>
            </div>
        </body>
        </html>`.trim()

        await updateDoc(doc(firestore, 'projects', projectId), {
          backendCode,
          frontendCode,
          documentation,
          apiExplorerCode,
          devopsConfig: `# DevOps config generation is not implemented in this version.`,
          monitoringConfig: `# Monitoring config generation is not implemented in this version.`,
          status: 'generated',
        })

        toast({
          title: 'Project Created!',
          description: 'Redirecting to your new project...',
        })
        router.push(`/dashboard/projects/${projectId}`)
      } catch (error: any) {
        console.error('Error saving project to Firestore:', error)
        toast({
          variant: 'destructive',
          title: 'Database Error',
          description: `Failed to save project: ${error.message}`,
        })
        // Optional: Mark the project as failed if it was created
        if (projectId) {
          try {
            await updateDoc(doc(firestore, 'projects', projectId), {
              status: 'failed',
              error:
                error.message ||
                'Failed to save to Firestore after generation.',
            })
          } catch (updateError) {
            console.error(
              "Failed to update project status to 'failed'",
              updateError
            )
          }
        }
      }
    }

    handleGenerationResult()
  }, [state, isPending, user, firestore, router, toast])

  return (
    <form action={formAction} className="space-y-4">
      <Textarea
        name="prompt"
        placeholder="e.g., 'a blog platform with user authentication and markdown support'"
        className="min-h-[120px] resize-none p-4 text-base"
        required
      />
      <SubmitButton />
    </form>
  )
}
