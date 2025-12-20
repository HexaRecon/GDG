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
      const projectFolder = zip.folder('my-generated-service')

      // Add backend code
      projectFolder?.file('index.js', project.backendCode || '')
      
      const packageJson = `
{
  "name": "generated-service-${project.id}",
  "version": "1.0.0",
  "description": "A microservice generated for the prompt: ${project.prompt}",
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
      projectFolder?.file('package.json', packageJson)


      // Add frontend code
      projectFolder?.file('App.js', project.frontendCode || '')

      // Add Documentation
      projectFolder?.file('README.md', project.documentation || '')
      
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
