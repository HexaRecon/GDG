'use client'

import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { createProjectFromPrompt } from '@/app/dashboard/actions'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Loader2, Wand2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/firebase'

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
  const router = useRouter()
  const { toast } = useToast()
  const [state, formAction] = useActionState(createProjectFromPrompt, {
    message: '',
    projectId: null,
  })

  useEffect(() => {
    if (state.message && !state.projectId) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: state.message,
      })
    }
    if (state.projectId) {
      toast({
        title: 'Generation Complete!',
        description: 'Redirecting to your new project.',
      })
      router.push(`/dashboard/projects/${state.projectId}`)
    }
  }, [state, router, toast])

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="userId" value={user?.uid} />
      <Textarea
        name="prompt"
        placeholder="e.g., 'a blog platform with user authentication and markdown support'"
        className="min-h-[120px] resize-none p-4 text-base"
        required
      />
      <SubmitButton />
      {state.message && !state.projectId && (
        <p className="text-center text-sm text-destructive">{state.message}</p>
      )}
    </form>
  )
}
