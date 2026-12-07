import { useParams } from 'react-router'

import { PageHeader } from '@/components/page/PageHeader'

import { CodeRuleSection } from '../components/CodeRuleSection'
import { FieldDefSection } from '../components/FieldDefSection'
import { ItemCategorySection } from '../components/ItemCategorySection'
import { PlaceTypeSection } from '../components/PlaceTypeSection'

/** Trang `/w/:workspaceId/catalog`: loại địa điểm, nhóm đồ, mục tuỳ biến và dạng mã tự cấp của không gian. */
export function CatalogPage() {
  const { workspaceId = '' } = useParams()
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Danh mục" description="Những gì không gian này dùng để phân loại và mô tả địa điểm, người, đồ đạc." />
      <PlaceTypeSection ws={workspaceId} />
      <ItemCategorySection ws={workspaceId} />
      <FieldDefSection ws={workspaceId} />
      <CodeRuleSection ws={workspaceId} />
    </div>
  )
}
