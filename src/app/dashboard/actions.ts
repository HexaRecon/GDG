'use server'

import { promptToBlueprint } from '@/ai/flows/prompt-to-blueprint'
import { multiAgentCodeGeneration } from '@/ai/flows/multi-agent-code-generation'
import { generateApiExplorer } from '@/ai/flows/integrated-api-explorer'
import { saveProject } from '@/lib/projects'
import { z } from 'zod'

interface FormState {
  message: string
  projectId?: string | null
}

const promptSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters'),
  userId: z.string().min(1, 'User ID is required'),
})

export async function createProjectFromPrompt(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const rawData = {
    prompt: formData.get('prompt') as string,
    userId: formData.get('userId') as string,
  }

  const validatedPrompt = promptSchema.safeParse(rawData)
  if (!validatedPrompt.success) {
    return { message: validatedPrompt.error.errors[0].message }
  }

  const { prompt, userId } = validatedPrompt.data

  try {
    // 1. Prompt to Blueprint
    const blueprintResult = await promptToBlueprint({ prompt })
    const blueprint = blueprintResult.blueprint

    // 2. Multi-agent code generation
    const codeGenResult = await multiAgentCodeGeneration({ blueprint })

    // 3. Generate API Explorer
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

    // 4. Save the project
    const newProject = await saveProject({
      userId: userId,
      prompt,
      blueprint,
      ...codeGenResult,
      apiExplorerCode: apiExplorerResult.explorerCode,
    })

    return { message: 'Project created successfully', projectId: newProject.id }
  } catch (error) {
    console.error('Error during project generation:', error)
    return { message: 'An unexpected error occurred. Please try again.' }
  }
}
