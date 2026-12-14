/** Các thông tin ngắn dưới tên hồ sơ. Từng mục giữ vị trí riêng khi xuống dòng. */
export function MetadataList({ items }: { items: readonly (string | null | undefined)[] }) {
  return (
    <ul role="list" className="supporting-text flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-0.5 tabular-nums">
      {items.map((item, index) => item && <li key={`${index}-${item}`} className="min-w-0">{item}</li>)}
    </ul>
  )
}
