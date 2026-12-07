import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { expect, test } from 'vitest'

import { UrlTabs } from './UrlTabs'

const TABS = [
  { value: 'info', label: 'Thông tin', content: <p>Nội dung thông tin</p> },
  { value: 'history', label: 'Lịch sử', content: <p>Nội dung lịch sử</p> },
]

function Search() {
  return <p data-testid="search">{useLocation().search}</p>
}

function renderAt(search: string) {
  render(
    <MemoryRouter initialEntries={[`/items/1${search}`]}>
      <UrlTabs tabs={TABS} />
      <Search />
    </MemoryRouter>,
  )
}

test('theTabOnTheUrlIsOpen', () => {
  renderAt('?tab=history')
  expect(screen.getByRole('tab', { name: 'Lịch sử' })).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByText('Nội dung lịch sử')).toBeInTheDocument()
  expect(screen.queryByText('Nội dung thông tin')).not.toBeInTheDocument()
})

test('anUnknownTabOpensTheFirstOne', () => {
  renderAt('?tab=khong-co')
  expect(screen.getByText('Nội dung thông tin')).toBeInTheDocument()
})

test('theFirstTabStaysOffTheUrl', async () => {
  const user = userEvent.setup()
  renderAt('')
  await user.click(screen.getByRole('tab', { name: 'Lịch sử' }))
  expect(screen.getByTestId('search')).toHaveTextContent('?tab=history')
  await user.click(screen.getByRole('tab', { name: 'Thông tin' }))
  expect(screen.getByTestId('search')).toBeEmptyDOMElement()
})
