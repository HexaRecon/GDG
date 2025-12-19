'use client'

import { Card, CardContent } from '@/components/ui/card'
import { useEffect, useState } from 'react'

const prompts = [
  'a real-time chat app with sentiment analysis...',
  'a photo gallery with AI-powered tagging...',
  'a subscription-based newsletter service...',
  'an e-commerce backend for a boutique shop...',
]

export function AnimatedPrompt() {
  const [currentPrompt, setCurrentPrompt] = useState(prompts[0])
  const [displayedPrompt, setDisplayedPrompt] = useState('')
  const [promptIndex, setPromptIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const handleTyping = () => {
      if (isDeleting) {
        setDisplayedPrompt((prev) => prev.substring(0, prev.length - 1))
      } else {
        setDisplayedPrompt((prev) =>
          currentPrompt.substring(0, prev.length + 1)
        )
      }

      if (!isDeleting && displayedPrompt === currentPrompt) {
        setTimeout(() => setIsDeleting(true), 2000)
      } else if (isDeleting && displayedPrompt === '') {
        setIsDeleting(false)
        setPromptIndex((prev) => (prev + 1) % prompts.length)
      }
    }

    const typingSpeed = isDeleting ? 30 : 100
    const timeout = setTimeout(handleTyping, typingSpeed)
    return () => clearTimeout(timeout)
  }, [displayedPrompt, isDeleting, currentPrompt])

  useEffect(() => {
    setCurrentPrompt(prompts[promptIndex])
  }, [promptIndex])

  return (
    <Card className="flex h-full flex-col justify-center bg-secondary/50">
      <CardContent className="p-6">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500"></div>
          <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
          <div className="h-3 w-3 rounded-full bg-green-500"></div>
        </div>
        <div className="mt-4 font-code text-sm text-muted-foreground">
          <span className="text-primary">»</span>{' '}
          <span className="text-foreground">{displayedPrompt}</span>
          <span className="animate-ping">_</span>
        </div>
      </CardContent>
    </Card>
  )
}
