import { cn } from 'cn'
import { useId } from 'react'

export type Choice = { id: string; label: string; /** Dòng phụ để phân biệt hai lựa chọn cùng tên. */ note?: string }

/**
 * Chọn một trong một danh sách ngắn. `note` là mô tả của lựa chọn, không nằm trong tên của nó.
 * @param inline xếp ngang (hai ba lựa chọn cố định) thay vì thành cột cuộn được (kết quả tìm)
 */
export function ChoiceList({
  label,
  choices,
  value,
  onChange,
  inline = false,
}: {
  label: string
  choices: Choice[]
  value: string | null
  onChange: (id: string) => void
  inline?: boolean
}) {
  const group = useId()
  return (
    <div role="radiogroup" aria-label={label} className={inline ? 'flex flex-wrap gap-2' : 'flex max-h-64 flex-col gap-0.5 overflow-y-auto empty:hidden'}>
      {choices.map((choice) => {
        const nameId = `${group}-${choice.id}-name`
        const noteId = `${group}-${choice.id}-note`
        return (
          <label
            key={choice.id}
            className={cn(
              'flex min-h-(--control-height) shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted has-[:checked]:bg-primary/10',
              inline && 'border border-input has-[:checked]:border-primary',
            )}
          >
            <input
              type="radio"
              name={group}
              value={choice.id}
              checked={value === choice.id}
              onChange={() => onChange(choice.id)}
              aria-labelledby={nameId}
              aria-describedby={choice.note ? noteId : undefined}
              className="size-4 shrink-0 accent-primary"
            />
            <span className="flex min-w-0 flex-col">
              <span id={nameId} className="truncate">
                {choice.label}
              </span>
              {choice.note && (
                <span id={noteId} className="truncate text-xs text-muted-foreground">
                  {choice.note}
                </span>
              )}
            </span>
          </label>
        )
      })}
    </div>
  )
}
