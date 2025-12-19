import type { Project } from './types'

const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj_1',
    userId: '12345',
    prompt: 'A real-time chat application with sentiment analysis',
    blueprint: JSON.stringify({
      serviceName: 'RealTimeChat',
      backend: { framework: 'FastAPI', database: 'Firestore' },
      frontend: { framework: 'Next.js' },
    }),
    backendCode: `from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/")\ndef read_root():\n    return {"Hello": "World"}`,
    frontendCode: `export default function Home() {\n  return <h1>Chat App</h1>\n}`,
    devopsConfig: 'Dockerfile and Kubernetes YAMLs',
    monitoringConfig: 'Grafana dashboard JSON',
    documentation:
      '# Real-time Chat App\nThis service provides real-time chat functionality...',
    apiExplorerCode: `<!DOCTYPE html>
<html>
<head>
  <title>API Explorer</title>
  <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@3/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@3/swagger-ui-bundle.js"></script>
  <script>
    const spec = {
      "openapi": "3.0.0",
      "info": { "title": "Chat API", "version": "1.0.0" },
      "paths": { "/": { "get": { "summary": "Read Root", "responses": { "200": { "description": "Successful Response" } } } } }
    };
    SwaggerUIBundle({ spec: spec, dom_id: '#swagger-ui' });
  </script>
</body>
</html>`,
    createdAt: new Date().toISOString(),
  },
]

// In-memory store for new projects
const newProjects: Project[] = []

export async function getProjects(): Promise<Project[]> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  return [...MOCK_PROJECTS, ...newProjects].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function getProjectById(id: string): Promise<Project | undefined> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  return [...MOCK_PROJECTS, ...newProjects].find((p) => p.id === id)
}

export async function saveProject(
  projectData: Omit<Project, 'id' | 'createdAt'>
): Promise<Project> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  const newProject: Project = {
    ...projectData,
    id: `proj_${Date.now()}`,
    createdAt: new Date().toISOString(),
  }
  newProjects.unshift(newProject)
  return newProject
}
