import { useState } from 'react'

import { ViewDialog } from '@/components/common/ViewDialog'
import { Button } from '@/components/ui/button'

import type { PhotoOwner } from '../types'
import { PhotosTab } from './PhotosTab'

export function EvidenceButton({ ws, owner, title }: { ws: string; owner: PhotoOwner; title: string }) {
  const [open, setOpen] = useState(false)
  return <>
    <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Bằng chứng</Button>
    {open && <ViewDialog onClose={() => setOpen(false)} title="Ảnh bằng chứng" description={title} size="xl">
      <PhotosTab ws={ws} owner={owner} />
    </ViewDialog>}
  </>
}
