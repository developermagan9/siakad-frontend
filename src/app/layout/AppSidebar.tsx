import { Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { NavLink, useLocation } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import { brand } from '@/app/config/brand'
import { visibleMenu } from '@/app/navigation/menu'
import logoMark from '@/assets/images/logo-mark.png'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/shared/ui/sidebar'
import { Switch } from '@/shared/ui/switch'

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 shrink-0 justify-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:px-2">
        <CampusBrand />
      </SidebarHeader>

      <SidebarContent className="py-2">
        <NavigationMenu />
      </SidebarContent>

      <SidebarFooter className="shrink-0 border-t border-sidebar-border px-3 py-3 group-data-[collapsible=icon]:px-2">
        <DarkModeToggle />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function CampusBrand() {
  return (
    <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
      <img
        src={logoMark}
        alt={`Logo ${brand.name}`}
        className="size-10 shrink-0 object-contain group-data-[collapsible=icon]:size-8"
      />
      <div className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
        <span className="line-clamp-2 text-sm font-extrabold tracking-tight text-brand uppercase">
          {brand.name}
        </span>
        <span className="truncate text-[11px] text-muted-foreground">{brand.appDescription}</span>
      </div>
    </div>
  )
}

const isActivePath = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`)

function NavigationMenu() {
  const { hasPermission, user } = useAuth()
  const { pathname } = useLocation()

  return visibleMenu(hasPermission, !!user?.studentId).map((section) => (
    <SidebarGroup key={section.title} className="px-3 py-1 group-data-[collapsible=icon]:px-2">
      <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {section.items.map((item) => (
            <SidebarMenuItem key={item.path}>
              <SidebarMenuButton
                asChild
                isActive={isActivePath(pathname, item.path)}
                tooltip={item.title}
              >
                <NavLink to={item.path}>
                  <item.icon />
                  <span>{item.title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ))
}

function DarkModeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <label className="flex h-9 items-center gap-2 rounded-md px-2 text-sm group-data-[collapsible=icon]:hidden">
          <Moon className="size-4" />
          <span className="flex-1">Mode Gelap</span>
          <Switch checked={isDark} onCheckedChange={(on) => setTheme(on ? 'dark' : 'light')} />
        </label>
        <SidebarMenuButton
          className="hidden group-data-[collapsible=icon]:flex"
          tooltip="Mode Gelap"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
          <Moon />
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
