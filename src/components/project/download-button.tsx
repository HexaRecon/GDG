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

      // Add backend code
      zip.folder('backend')?.file('main.py', project.backendCode)

      // Add frontend code
      zip.folder('frontend')?.file('App.tsx', project.frontendCode)

      // Add DevOps config
      zip.folder('devops')?.file('docker-compose.yml', project.devopsConfig)
      
      // Add Monitoring config
      zip.folder('monitoring')?.file('grafana-dashboard.json', project.monitoringConfig)

      // Add Documentation
      zip.file('README.md', project.documentation)
      
      // Add API Explorer
      zip.file('api-explorer.html', project.apiExplorerCode)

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
