'use client'

import { useState } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import type { Project } from '@/lib/types'

interface DownloadButtonProps {
  project: Project
}

export function DownloadButton({ project }: DownloadButtonProps) {
  const [isZipping, setIsZipping] = useState(false)

  const handleDownload = async () => {
    setIsZipping(true)
    try {
      const zip = new JSZip()
      const projectFolder = zip.folder(project.prompt.toLowerCase().replace(/\s+/g, '-').slice(0, 30) || 'my-generated-service');

      if (!projectFolder) {
        throw new Error("Could not create project folder in zip.");
      }

      // Add backend code
      const backendFolder = projectFolder.folder('backend');
      backendFolder?.file('index.js', project.backendCode || '');
      const backendPackageJson = `
{
  "name": "backend",
  "version": "1.0.0",
  "description": "Backend for ${project.prompt}",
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
      backendFolder?.file('package.json', backendPackageJson);
      if (project.devopsConfig) {
        const dockerfileContent = project.devopsConfig.split('---')[0]?.replace('# backend/Dockerfile', '').trim();
        if (dockerfileContent) {
            backendFolder?.file('Dockerfile', dockerfileContent);
        }
      }


      // Add frontend code
      const frontendFolder = projectFolder.folder('frontend');
      frontendFolder?.file('App.js', project.frontendCode || '');
      const frontendPackageJson = `
{
  "name": "frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
   "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
      `.trim();
      frontendFolder?.file('package.json', frontendPackageJson);
       if (project.devopsConfig) {
        const dockerfileContent = project.devopsConfig.split('---')[1]?.replace('# frontend/Dockerfile', '').trim();
        if (dockerfileContent) {
            frontendFolder?.file('Dockerfile', dockerfileContent);
        }
      }

      // Add docker-compose
      if (project.devopsConfig) {
          const composeContent = project.devopsConfig.split('---')[2]?.replace("# docker-compose.yml", "").trim();
          if (composeContent) {
              projectFolder.file('docker-compose.yml', composeContent);
          }
      }
      
      // Add k8s manifests
      if (project.monitoringConfig) {
        const k8sFolder = projectFolder.folder('k8s');
        k8sFolder?.file('deployment.yaml', project.monitoringConfig.replace('# k8s/deployment.yaml', '').trim());
      }


      // Add Documentation
      projectFolder.file('README.md', project.documentation || '')
      
      // Generate and save the zip file
      const content = await zip.generateAsync({ type: 'blob' })
      const projectName = project.prompt.toLowerCase().replace(/\s+/g, '-').slice(0, 20)
      saveAs(content, `${projectName}-service.zip`)
    } catch (error) {
      console.error('Error creating zip file:', error)
      // Optionally, show a toast notification for the error
    } finally {
      setIsZipping(false)
    }
  }

  return (
    <Button onClick={handleDownload} disabled={isZipping}>
      {isZipping ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Download className="mr-2 h-4 w-4" />
      )}
      {isZipping ? 'Packaging...' : 'Download Project'}
    </Button>
  )
}
