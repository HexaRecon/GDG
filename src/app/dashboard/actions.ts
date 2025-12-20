'use server'

import { saveProject, updateProject } from '@/lib/projects'
import { z } from 'zod'
import { generateService } from '@/ai/flows/generate-service-flow'

interface FormState {
  message: string
  projectId?: string | null
}

const formSchema = z.object({
  prompt: z.string().min(1, 'Prompt cannot be empty.').min(10, 'Prompt must be at least 10 characters long.'),
})

export async function createProjectFromPrompt(
  userId: string,
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  if (!userId) {
    return { message: 'Authentication error: You must be logged in to create a project.' }
  }
    
  const validatedFields = formSchema.safeParse({
    prompt: formData.get('prompt'),
  })

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.flatten().fieldErrors.prompt?.[0] || 'Invalid prompt provided.',
    }
  }

  const { prompt } = validatedFields.data
  let projectId: string | undefined;

  try {
    // Step 1: Create a real Firestore document to track the project
    console.log(`[GenesisAI] Step 1: Creating project document for prompt: "${prompt}"`);
    const initialProject = await saveProject(userId, {
      prompt,
      status: 'pending',
    });
    projectId = initialProject.id;
    console.log(`[GenesisAI] Step 1 Complete: Created project document with ID: ${projectId}`);


    // Step 2: Generate real code templates using a Genkit flow
    console.log(`[GenesisAI] Step 2: Calling AI to generate code templates...`);
    const generatedOutput = await generateService({ prompt });
    console.log(`[GenesisAI] Step 2 Complete: AI generation finished.`);
    
    // Step 3: Define other generated assets (like package.json, which is template-based)
    const packageJson = `
{
  "name": "generated-service-${projectId}",
  "version": "1.0.0",
  "description": "A microservice generated for the prompt: ${prompt}",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5"
  }
}
`.trim();

    // The API explorer is now a static explanation since we are not generating OpenAPI specs.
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
</html>`.trim();
    
    // Step 4: Update the project document with the generated content and set status to 'generated'
    console.log(`[GenesisAI] Step 3: Saving generated files to Firestore for project ID: ${projectId}`);
    await updateProject(projectId, {
      backendCode: generatedOutput.backendCode,
      frontendCode: generatedOutput.frontendCode,
      // NOTE: DevOps and Monitoring are not implemented. Explicitly state this.
      devopsConfig: `# DevOps config generation is not implemented in this version.`,
      monitoringConfig: `# Monitoring config generation is not implemented in this version.`,
      documentation: generatedOutput.documentation,
      apiExplorerCode: apiExplorerCode,
      status: 'generated',
    });
    console.log(`[GenesisAI] Step 3 Complete: Project generation finished successfully.`);

    return { message: 'Project created successfully!', projectId: projectId }

  } catch (error: any) {
    console.error('[GenesisAI] A critical error occurred during project generation:', {
      errorMessage: error.message,
      errorStack: error.stack,
      prompt: prompt,
      userId: userId,
      projectId: projectId,
    })
    
    // Step 5: If any step fails, mark the project as 'failed' in Firestore
    if (projectId) {
      try {
        await updateProject(projectId, {
          status: 'failed',
          error: error.message || 'An unknown error occurred during generation.',
        });
      } catch (updateError) {
        console.error('[GenesisAI] CRITICAL: Failed to update project with error state:', updateError);
      }
    }
    
    // Step 6: Return a specific error message
    if (error.name === 'FirestorePermissionError' || (error.code && error.code.includes('permission-denied'))) {
        return { message: 'Error: You do not have permission to create this project. Please check your Firestore security rules.' };
    }
    
    return { message: `Generation failed: ${error.message || 'Please check the server logs for more details.'}` }
  }
}
