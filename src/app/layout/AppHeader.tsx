import { KeyRound, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import { initials } from '@/shared/lib/format'
import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { SidebarTrigger } from '@/shared/ui/sidebar'

export function AppHeader() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const displayName = user?.fullName ?? 'Pengguna'
  const displayRole = user?.roles[0]?.name ?? 'Tanpa peran'

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-card px-4 md:gap-4 md:px-6 xl:px-8">
      <SidebarTrigger className="-ml-1" />

      <div className="ml-auto flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 gap-2.5 px-2" aria-label="Menu akun">
              <Avatar className="size-8">
                <AvatarFallback className="bg-brand-soft text-xs font-semibold text-brand">
                  {initials(displayName)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-left leading-tight sm:grid">
                <span className="text-sm font-semibold">{displayName}</span>
                <span className="text-xs text-muted-foreground">{displayRole}</span>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="grid">
                <span className="truncate">{displayName}</span>
                {user?.username && (
                  <span className="truncate text-xs font-normal text-muted-foreground">
                    {user.username}
                  </span>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/akun">
                <KeyRound />
                Akun & Keamanan
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void handleLogout()}>
              <LogOut />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
