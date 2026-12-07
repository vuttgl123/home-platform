import { useNavigate } from 'react-router'

import { FormDialog } from '@/components/form/FormDialog'

import { WorkspaceForm } from './WorkspaceForm'

/** Hộp thoại tạo không gian; tạo xong thì chuyển sang không gian mới. */
export function CreateWorkspaceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate()
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title="Tạo không gian"
      description="Mỗi không gian có cây địa điểm, người và đồ đạc riêng, cùng một bộ danh mục mặc định."
    >
      <WorkspaceForm
        onCancel={() => onOpenChange(false)}
        onCreated={(workspace) => {
          onOpenChange(false)
          void navigate(`/w/${workspace.id}`)
        }}
      />
    </FormDialog>
  )
}
