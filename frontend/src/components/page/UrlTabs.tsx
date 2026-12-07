import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type UrlTab = { value: string; label: string; content: ReactNode }

/**
 * Các tab của một trang bản ghi; tab đang mở nằm trên URL (`?tab=`) để chép đường dẫn gửi người khác.
 * Tab đầu là mặc định và không ghi lên URL; tab lạ trên URL thì mở tab đầu. Chỉ tab đang mở được dựng.
 */
export function UrlTabs({ tabs }: { tabs: UrlTab[] }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const current = tabs.find((tab) => tab.value === requested) ?? tabs[0]
  return (
    <Tabs value={current.value} onValueChange={(value) => setSearchParams(value === tabs[0].value ? {} : { tab: String(value) }, { replace: true })}>
      <LineTabsList tabs={tabs} />
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="pt-3">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}

/** Dải tab gạch chân, cuộn ngang khi không đủ chỗ. Đặt trong một `Tabs`; trang dùng `UrlTabs` hay `FilterTabs`. */
export function LineTabsList({ label, tabs }: { label?: string; tabs: { value: string; label: ReactNode }[] }) {
  return (
    <TabsList variant="line" aria-label={label} className="w-full justify-start overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
      {tabs.map((tab) => (
        <TabsTrigger key={tab.value} value={tab.value} className="flex-none">
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>
  )
}
