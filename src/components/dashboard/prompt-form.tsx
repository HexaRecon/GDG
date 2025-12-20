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
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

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
      // 1. Handle generation failure from the server action
      if (state.error || !state.generationOutput) {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: state.message,
        })
        return
      }

      // 2. Ensure user is logged in before writing to Firestore
      if (!user) {
        toast({
          variant: 'destructive',
          title: 'Authentication Error',
          description: 'You must be logged in to save a project.',
        })
        router.push('/login') // Redirect to login if not authenticated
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
        
        const docRef = await addDoc(collection(firestore, 'projects'), projectData)
        projectId = docRef.id

        // 4. Update the document with the generated code from the server action
        const { backendCode, frontendCode, documentation, devopsConfig, monitoringConfig, apiExplorerCode } = state.generationOutput

        await updateDoc(doc(firestore, 'projects', projectId), {
          backendCode,
          frontendCode,
          documentation,
          devopsConfig,
          monitoringConfig,
          apiExplorerCode,
          status: 'generated',
        })

        toast({
          title: 'Project Created!',
          description: 'Redirecting to your new project...',
        })
        router.push(`/dashboard/projects/${projectId}`)

      } catch (error: any) {
        console.error('Error saving project to Firestore:', error)
        
        // Emit a detailed permission error for the developer overlay
        if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({
                path: projectId ? `projects/${projectId}` : 'projects',
                operation: projectId ? 'update' : 'create',
                requestResourceData: state.generationOutput,
            });
            errorEmitter.emit('permission-error', permissionError);
        }

        toast({
          variant: 'destructive',
          title: 'Database Error',
          description: `Failed to save project: ${error.message}`,
        })
        
        // Optional: Mark the project as failed if it was created but the update failed
        if (projectId) {
          try {
            await updateDoc(doc(firestore, 'projects', projectId), {
              status: 'failed',
              error:
                error.message ||
                'Failed to save generated code to Firestore.',
            })
          } catch (updateError) {
            console.error("Failed to update project status to 'failed'", updateError)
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
