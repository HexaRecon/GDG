'use server'

import { promptToBlueprint } from '@/ai/flows/prompt-to-blueprint'
import { multiAgentCodeGeneration } from '@/ai/flows/multi-agent-code-generation'
import { generateApiExplorer } from '@/ai/flows/integrated-api-explorer'
import { saveProject } from '@/lib/projects'
import { z } from 'zod'
import { getAuth } from 'firebase/auth'
import { initializeFirebase } from '@/firebase'

interface FormState {
  message: string
  projectId?: string | null
}

const formSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters long.'),
  userId: z.string().min(1, 'User must be authenticated.'),
})

export async function createProjectFromPrompt(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  // Pre-generation check: Authentication
  // Although we get userId from the form, this is a server-side check.
  const { auth } = initializeFirebase()
  const user = auth.currentUser
  if (!user || user.uid !== formData.get('userId')) {
    return { message: 'Authentication error: You must be logged in to create a project.' }
  }

  const validatedFields = formSchema.safeParse({
    prompt: formData.get('prompt'),
    userId: formData.get('userId'),
  })

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.flatten().fieldErrors.prompt?.[0] || 'Invalid prompt provided.',
    }
  }

  const { prompt, userId } = validatedFields.data

  try {
    // 1. Prompt to Blueprint
    const blueprintResult = await promptToBlueprint({ prompt })
    const blueprint = blueprintResult.blueprint

    // 2. Multi-agent code generation
    const codeGenResult = await multiAgentCodeGeneration({ blueprint })

    // 3. Generate API Explorer (using a mock for now)
    const mockApiDefinition = JSON.stringify({
      openapi: '3.0.0',
      info: {
        title: 'Generated API',
        version: '1.0.0',
        description: `API generated from prompt: "${prompt}"`,
      },
      paths: {
        '/api/v1/items': {
          get: {
            summary: 'Get Items',
            responses: { '200': { description: 'A list of items' } },
          },
        },
      },
    })
    const apiExplorerResult = await generateApiExplorer({
      apiDefinition: mockApiDefinition,
    })

    // 4. Save the project to Firestore
    const newProject = await saveProject({
      prompt,
      blueprint,
      ...codeGenResult,
      apiExplorerCode: apiExplorerResult.explorerCode,
    })

    return { message: 'Project created successfully!', projectId: newProject.id }
  } catch (error: any) {
    // Structured error logging
    console.error('An error occurred during project generation:', {
      errorMessage: error.message,
      errorStack: error.stack,
      prompt: prompt,
      userId: userId,
    })

    // User-friendly but specific feedback
    if (error.name === 'FirestorePermissionError' || error.message.includes('permission-denied')) {
      return { message: 'Error: Firestore permission denied. Please check your security rules.' }
    }
    
    return { message: 'An unexpected error occurred during generation. Please check the logs.' }
  }
}
