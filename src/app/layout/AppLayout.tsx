import { Outlet } from 'react-router'
import { AppHeader } from '@/app/layout/AppHeader'
import { AppSidebar } from '@/app/layout/AppSidebar'
import { SidebarInset, SidebarProvider } from '@/shared/ui/sidebar'

export function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <AppHeader />
        {/* SidebarInset sudah berupa <main>; jangan menumpuk <main> lagi. */}
        {/* @container/main: layout halaman responsif terhadap LEBAR KONTEN (layar dikurangi sidebar),
            bukan lebar layar. Pakai varian @3xl/main:, @5xl/main:, dst. untuk grid halaman. */}
        <div className="@container/main w-full flex-1 px-4 py-5 md:px-6 md:py-6 xl:px-8 xl:py-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
