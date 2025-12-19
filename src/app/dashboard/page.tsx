import { PromptForm } from '@/components/dashboard/prompt-form'

export default function DashboardPage() {
  const examplePrompts = [
    'A real-time chat app with sentiment analysis',
    'A photo gallery with AI-powered tagging',
    'A subscription-based newsletter service',
  ]

  return (
    <div className="flex h-full flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Create your service
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Describe what you want to build in plain English.
          </p>
        </div>

        <PromptForm />

        <div className="mt-8 text-center">
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
            Try an example:
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {examplePrompts.map((prompt) => (
              <span
                key={prompt}
                className="cursor-pointer rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground hover:bg-secondary/80"
              >
                {prompt}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
