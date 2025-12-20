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

function parseAndAddFiles(zipFolder: JSZip | null, fileContent: string, isDevOpsOrDocs = false) {
  if (!zipFolder || !fileContent) return

  const fileSeparator = isDevOpsOrDocs ? /# File: /g : /\/\/ File: /g
  const sections = fileContent.split(fileSeparator).filter(Boolean)

  sections.forEach((section) => {
    const lines = section.split('\n')
    const filePath = lines[0]?.trim()
    if (!filePath) return

    const content = lines.slice(2).join('\n')
    const cleanedPath = filePath.replace(/---/g, '').trim()

    if (cleanedPath) {
      zipFolder.file(cleanedPath, content)
    }
  })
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

      // Add backend files
      const backendFolder = projectFolder.folder('backend')
      parseAndAddFiles(backendFolder, project.backendCode || '')
      
      // Add frontend files
      const frontendFolder = projectFolder.folder('frontend')
      parseAndAddFiles(frontendFolder, project.frontendCode || '')

      // Add devops files
      const devopsFolder = projectFolder.folder('devops')
      parseAndAddFiles(devopsFolder, project.devopsConfig || '', true)
      
      // Add monitoring files
      const monitoringFolder = projectFolder.folder('monitoring')
      parseAndAddFiles(monitoringFolder, project.monitoringConfig || '', true)
      
      // Add Documentation files
      const docsFolder = projectFolder.folder('docs')
      parseAndAddFiles(docsFolder, project.documentation || '', true)
      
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
