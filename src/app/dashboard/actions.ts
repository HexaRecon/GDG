'use server'

import { saveProject, updateProject } from '@/lib/projects'
import { z } from 'zod'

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
    // 1. Create a real Firestore document to track the project
    const initialProject = await saveProject(userId, {
      prompt,
      status: 'pending',
    });
    projectId = initialProject.id;
    console.log(`[GenesisAI] Step 1: Created project document with ID: ${projectId}`);


    // 2. Generate real backend code (simplified, template-based)
    console.log(`[GenesisAI] Step 2: Generating code templates for prompt: "${prompt}"`);
    const backendCode = `
const express = require('express');
const app = express();
const port = 3001;

// API endpoint based on the prompt: "${prompt}"
app.get('/api/data', (req, res) => {
  res.json({ message: 'Hello from your generated microservice!', prompt: "${prompt}" });
});

app.listen(port, () => {
  console.log(\`Server listening at http://localhost:\${port}\`);
});
`.trim();
    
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
    "express": "^4.18.2"
  }
}
`.trim();

    // 3. Define other generated assets (as plain text)
    const frontendCode = `
import React from 'react';

function App() {
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(data => setMessage(data.message));
  }, []);

  return (
    <div>
      <h1>Generated Frontend</h1>
      <p>Message from backend: {message}</p>
    </div>
  );
}

export default App;
`.trim();
    const documentation = `## Documentation for: ${prompt}\n\nThis document describes the generated microservice. The backend is a simple Express.js server with one endpoint.`;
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
    </style>
</head>
<body>
    <h1>API Explorer</h1>
    <div class="endpoint">
        <span class="method">GET</span>
        <span class="path">/api/data</span>
        <p>Returns a simple JSON object.</p>
    </div>
</body>
</html>`.trim();
    
    // 4. Update the project document with the generated content and set status to 'generated'
    console.log(`[GenesisAI] Step 3: Saving generated files to Firestore for project ID: ${projectId}`);
    await updateProject(projectId, {
      backendCode: backendCode,
      frontendCode: frontendCode,
      devopsConfig: `# DevOps config generation is not implemented yet.`, // Explicitly state it's not implemented
      monitoringConfig: `# Monitoring config generation is not implemented yet.`,
      documentation: documentation,
      apiExplorerCode: apiExplorerCode,
      status: 'generated',
    });
    console.log(`[GenesisAI] Step 4: Project generation complete.`);

    return { message: 'Project created successfully!', projectId: projectId }

  } catch (error: any) {
    console.error('[GenesisAI] An error occurred during project generation:', {
      errorMessage: error.message,
      errorStack: error.stack,
      prompt: prompt,
      userId: userId,
      projectId: projectId,
    })
    
    if (projectId) {
      // If an error happened after the project document was created, update it with the error.
      try {
        await updateProject(projectId, {
          status: 'failed',
          error: error.message || 'Unknown error',
        });
      } catch (updateError) {
        console.error('[GenesisAI] Failed to update project with error state:', updateError);
      }
    }
    
    if (error.name === 'FirestorePermissionError' || (error.code && error.code.includes('permission-denied'))) {
        return { message: 'Error: You do not have permission to create a project. Please check your Firestore security rules.' };
    }
    
    return { message: 'An unexpected error occurred during generation. Please check the logs.' }
  }
}
