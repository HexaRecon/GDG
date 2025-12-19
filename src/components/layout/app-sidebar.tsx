'use client'

import {
  Bell,
  Home,
  LogOut,
  Network,
  History,
  Package,
  Settings,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Logo } from '../logo'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useAuth } from '@/firebase/auth/use-user'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { getProjects } from '@/lib/projects'
import type { Project } from '@/lib/types'
import { useEffect, useState } from 'react'

export function AppSidebar() {
  const pathname = usePathname()
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    async function fetchProjects() {
      if (user?.uid && !loading) {
        const projs = await getProjects(user.uid)
        setProjects(projs)
      }
    }
    fetchProjects()
  }, [user?.uid, loading])
  
  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'Home' },
    { href: '/dashboard/projects', icon: Package, label: 'Projects' },
    {
      href: '/dashboard/project-versioning',
      icon: History,
      label: 'Project History',
    },
    {
      href: '/dashboard/api-explorer',
      icon: Network,
      label: 'API Explorer',
    },
    { href: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
    { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ]
  
  const isActive = (href: string) => pathname === href

  return (
    <aside className="sticky top-0 flex h-screen w-16 flex-col border-r bg-background transition-all duration-300 ease-in-out md:w-64">
      <div className="flex h-16 items-center justify-center border-b md:justify-start md:px-6">
        <Link href="/dashboard">
          <div className="hidden md:block">
            <Logo />
          </div>
          <div className="block md:hidden">
            <Logo />
          </div>
        </Link>
      </div>
      <TooltipProvider>
        <nav className="flex flex-1 flex-col gap-4 p-2 md:p-4">
          {navItems.map((item) => (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                <Button
                  asChild
                  variant={isActive(item.href) ? 'secondary' : 'ghost'}
                  className="flex items-center justify-center md:justify-start md:gap-3"
                >
                  <Link href={item.href}>
                    <item.icon className="h-5 w-5" />
                    <span className="hidden md:inline">{item.label}</span>
                  </Link>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="md:hidden">
                {item.label}
              </TooltipContent>
            </Tooltip>
          ))}
          <div className="mt-4 hidden md:block">
            <h3 className="mb-2 px-4 text-xs font-semibold uppercase text-muted-foreground">
              Recent Projects
            </h3>
            <div className="flex flex-col gap-1">
              {projects.slice(0, 3).map((project) => (
                <Button
                  key={project.id}
                  asChild
                  variant="ghost"
                  className="h-8 justify-start"
                >
                  <Link href={`/dashboard/projects/${project.id}`}>
                    <span className="truncate">{project.prompt}</span>
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        </nav>
      </TooltipProvider>
      <div className="mt-auto border-t p-2 md:p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex w-full items-center justify-center md:justify-start md:gap-3"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.photoURL ?? ''} alt={user?.displayName ?? 'User'} />
                <AvatarFallback>
                  {user?.displayName?.charAt(0)?.toUpperCase() ?? 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:inline">
                <p className="truncate text-sm font-medium">
                  {user?.displayName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {user?.displayName}
                </p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}
