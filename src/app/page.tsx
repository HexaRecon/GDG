import { Button } from '@/components/ui/button'
import { ArrowRight, Bot, Code, Cpu, Layers } from 'lucide-react'
import Link from 'next/link'
import { AnimatedPrompt } from '@/components/landing/animated-prompt'
import { Logo } from '@/components/logo'

export default function LandingPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border/40 bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
        <Logo />
        <Button asChild>
          <Link href="/login">
            Get Started <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    From <span className="text-primary">Prompt</span> to{' '}
                    <span className="text-accent">Production</span>
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    GenesisAI converts natural language into full-stack
                    microservices. Describe your idea, and let our AI agents
                    build, deploy, and document it for you.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg" className="group">
                    <Link href="/login">
                      Start Building for Free
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </div>
              </div>
              <AnimatedPrompt />
            </div>
          </div>
        </section>

        <section
          id="features"
          className="w-full bg-secondary py-12 md:py-24 lg:py-32"
        >
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                  Key Features
                </div>
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">
                  An Entire Development Team, in an AI
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our multi-agent system handles every aspect of software
                  creation, ensuring enterprise-grade quality from architecture
                  to deployment.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 sm:grid-cols-2 md:grid-cols-3 lg:gap-12">
              <div className="flex flex-col items-center gap-2 text-center">
                <Bot className="h-10 w-10 text-primary" />
                <h3 className="text-xl font-bold">Intelligent Blueprinting</h3>
                <p className="text-muted-foreground">
                  Your prompt is converted into a structured service blueprint,
                  acting as the single source of truth.
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <Layers className="h-10 w-10 text-primary" />
                <h3 className="text-xl font-bold">Multi-Agent Generation</h3>
                <p className="text-muted-foreground">
                  Specialized AI agents generate backend, frontend, and DevOps
                  configurations in parallel.
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <Cpu className="h-10 w-10 text-primary" />
                <h3 className="text-xl font-bold">Production-Ready Code</h3>
                <p className="text-muted-foreground">
                  Get clean, maintainable, and scalable code that's ready for
                  real-world use.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 border-t p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} GenesisAI. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
