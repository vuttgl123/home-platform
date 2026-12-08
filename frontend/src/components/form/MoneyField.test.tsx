import { screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { expect, test } from 'vitest'

import { renderWithProviders } from '@/test/render'

import { MoneyField } from './MoneyField'

function Example() {
  const form = useForm<{ price: string }>({ defaultValues: { price: '' } })
  return <MoneyField form={form} name="price" label="Giá mua" />
}

test('groupsTheDigitsWhenLeavingTheBox', async () => {
  const { user } = renderWithProviders(<Example />)
  const price = screen.getByRole('textbox', { name: 'Giá mua (₫)' })

  await user.type(price, '1250000')
  expect(price).toHaveValue('1250000')
  await user.tab()
  expect(price).toHaveValue('1.250.000')
})

test('leavesTextItCannotReadAlone', async () => {
  const { user } = renderWithProviders(<Example />)
  const price = screen.getByRole('textbox', { name: 'Giá mua (₫)' })

  await user.type(price, '1,5')
  await user.tab()
  expect(price).toHaveValue('1,5')
})
