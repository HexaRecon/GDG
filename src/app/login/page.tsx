import { AuthForm } from '@/components/auth/auth-form'
import { Logo } from '@/components/logo'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-8 flex flex-col items-center">
        <Link href="/">
          <Logo />
        </Link>
        <p className="mt-2 text-muted-foreground">
          Sign in to start building
        </p>
      </div>
      <div className="w-full max-w-sm">
        <AuthForm />
      </div>
    </div>
  )
}
