import type { Present, RegistrySchemas } from '@/api'

/** Tiền đã chi chia ba loại và tổng; số tiền là chuỗi chữ số (đồng). Backend cộng, giao diện không tự cộng tiền. */
export type CostAmounts = Present<RegistrySchemas['CostAmounts'], 'purchase' | 'repair' | 'service' | 'total'>
