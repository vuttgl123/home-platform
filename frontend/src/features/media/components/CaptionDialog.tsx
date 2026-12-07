import { useState } from 'react'

import { DialogForm } from '@/components/form/DialogForm'
import { FormDialog } from '@/components/form/FormDialog'
import { TextField } from '@/components/form/TextField'

import { useSetCaption } from '../queries'
import type { Photo, PhotoOwner } from '../types'

/** Sửa chú thích của một ảnh; để trống là bỏ chú thích. */
export function CaptionDialog({
  ws,
  owner,
  photo,
  open,
  onOpenChange,
}: {
  ws: string
  owner: PhotoOwner
  photo: Photo
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} size="md" title="Sửa chú thích">
      <CaptionForm ws={ws} owner={owner} photo={photo} onDone={() => onOpenChange(false)} />
    </FormDialog>
  )
}

function CaptionForm({ ws, owner, photo, onDone }: { ws: string; owner: PhotoOwner; photo: Photo; onDone: () => void }) {
  const [caption, setCaption] = useState(photo.caption ?? '')
  const save = useSetCaption(ws, owner)
  return (
    <DialogForm
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate({ id: photo.id, caption }, { onSuccess: onDone })
      }}
      onCancel={onDone}
      submitLabel="Lưu"
      pending={save.isPending}
      errors={save.error ? [save.error.detail] : []}
    >
      <TextField
        label="Chú thích"
        value={caption}
        maxLength={255}
        autoComplete="off"
        description="Để trống nếu không cần chú thích"
        onChange={(event) => setCaption(event.target.value)}
      />
    </DialogForm>
  )
}
