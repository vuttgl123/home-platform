import { ArrowLeftIcon, ArrowRightIcon, ImageIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'

import { ActionMenu } from '@/components/common/ActionMenu'

import { photoAlt } from '../photoText'
import type { Photo, PhotoOwner } from '../types'
import { CaptionDialog } from './CaptionDialog'
import { RemovePhotoDialog } from './RemovePhotoDialog'

/** Ảnh bìa (địa điểm, món đồ) hay ảnh đại diện (người) của bản ghi, chọn từ các ảnh đã gắn. */
export type PhotoHighlight = {
  fileId: string | null
  label: 'Ảnh bìa' | 'Ảnh đại diện'
  setLabel: 'Đặt làm ảnh bìa' | 'Đặt làm ảnh đại diện'
  onSet: (fileId: string | null) => Promise<void>
}

/** Menu của một ảnh: sửa chú thích, đặt làm ảnh bìa hay đại diện, đổi chỗ, gỡ. */
export function PhotoActions({
  ws,
  owner,
  photo,
  index,
  count,
  highlight,
  onMove,
  onRemoved,
}: {
  ws: string
  owner: PhotoOwner
  photo: Photo
  index: number
  count: number
  highlight?: PhotoHighlight
  onMove: (delta: -1 | 1) => void
  onRemoved: () => Promise<void> | void
}) {
  const [dialog, setDialog] = useState<'caption' | 'remove' | null>(null)
  const close = (open: boolean) => !open && setDialog(null)
  return (
    <>
      <ActionMenu
        variant="overlay"
        label={`Thao tác với ${photoAlt(photo, index)}`}
        groups={[
          [
            { label: 'Sửa chú thích', icon: PencilIcon, onSelect: () => setDialog('caption') },
            highlight != null &&
              highlight.fileId !== photo.fileId && {
                label: highlight.setLabel,
                icon: ImageIcon,
                onSelect: () => void highlight.onSet(photo.fileId),
              },
            index > 0 && { label: 'Đưa lên trước', icon: ArrowLeftIcon, onSelect: () => onMove(-1) },
            index < count - 1 && { label: 'Đưa ra sau', icon: ArrowRightIcon, onSelect: () => onMove(1) },
          ],
          [{ label: 'Gỡ ảnh', icon: Trash2Icon, destructive: true, onSelect: () => setDialog('remove') }],
        ]}
      />
      {dialog === 'caption' && <CaptionDialog ws={ws} owner={owner} photo={photo} open onOpenChange={close} />}
      <RemovePhotoDialog
        ws={ws}
        owner={owner}
        photo={photo}
        open={dialog === 'remove'}
        onOpenChange={close}
        onRemoved={onRemoved}
      />
    </>
  )
}
