import { SearchIcon } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Outlet } from 'react-router'

import { WithTooltip } from '@/components/common/WithTooltip'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { SearchPalette, useSearchShortcut } from '@/features/search'
import { TodoBell } from '@/features/todos'
import { useMyWorkspaces } from '@/features/workspaces'

import { useWorkspaceId } from '../session/useSession'
import { AppSidebar } from './AppSidebar'
import { useDestinations } from './destinations'

/**
 * Khung của mọi trang trong một không gian: thanh bên (`AppSidebar`), hàng trên cùng (tìm nhanh,
 * chuông việc cần làm) và phần chính.
 *
 * Nằm dưới `RequireWorkspace`: không gian trên URL đã được kiểm tra là của người dùng.
 */
export function AppLayout() {
  const workspaceId = useWorkspaceId()
  const workspaces = useMyWorkspaces()
  const [searching, setSearching] = useState(false)
  const openSearch = useCallback(() => setSearching(true), [])
  useSearchShortcut(openSearch)
  const { daily, settings } = useDestinations(workspaceId)

  // RequireWorkspace đã chặn không gian không phải của người dùng, nên ở đây luôn tìm thấy.
  const current = workspaces.data?.find((workspace) => workspace.id === workspaceId)
  if (!current || !workspaces.data) {
    return null
  }

  return (
    <SidebarProvider>
      <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2">
        Đến nội dung chính
      </a>
      <AppSidebar workspaces={workspaces.data} current={current} />
      <SidebarInset id="workspace-content" tabIndex={-1}>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
          <WithTooltip label="Ẩn hoặc hiện thanh bên">
            <SidebarTrigger aria-label="Ẩn hoặc hiện thanh bên" />
          </WithTooltip>
          <Button
            variant="outline"
            className="max-w-sm min-w-0 flex-1 justify-start text-muted-foreground"
            onClick={openSearch}
          >
            <SearchIcon aria-hidden="true" />
            Tìm…
            <Kbd className="ml-auto hidden sm:inline-flex">Ctrl K</Kbd>
          </Button>
          <div className="ml-auto flex items-center">
            <TodoBell ws={current.id} />
          </div>
        </header>
        {/* `key`: đổi không gian thì ô tìm bắt đầu lại. */}
        <SearchPalette
          key={current.id}
          ws={current.id}
          destinations={[...daily, ...settings]}
          open={searching}
          onOpenChange={setSearching}
        />
        <div className="flex-1 p-4 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
