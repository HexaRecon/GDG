import { Terminal } from 'lucide-react'

export function Logo() {
  return (
    <div className="flex items-center justify-center gap-2 text-lg font-bold tracking-tighter text-foreground">
      <Terminal className="size-6 text-primary" />
      <span className="font-headline">GenesisAI</span>
    </div>
  )
}
