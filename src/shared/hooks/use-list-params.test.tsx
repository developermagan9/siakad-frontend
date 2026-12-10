import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useListParams } from '@/shared/hooks/use-list-params'

function setup(initialUrl: string) {
  let search = ''
  const wrapper = ({ children }: { children: ReactNode }) => {
    function Spy() {
      search = useLocation().search
      return <>{children}</>
    }
    const router = createMemoryRouter([{ path: '*', element: <Spy /> }], {
      initialEntries: [initialUrl],
    })
    return <RouterProvider router={router} />
  }
  const hook = renderHook(
    () => useListParams({ defaultSort: 'name,asc', filters: ['studyProgramId'] as const }),
    { wrapper },
  )
  return { ...hook, search: () => search }
}

describe('useListParams', () => {
  it('membaca default dan nilai dari URL (size dibatasi maks. 100)', () => {
    const { result } = setup('/mahasiswa?page=2&size=500&q=budi&studyProgramId=p1')
    expect(result.current.page).toBe(2)
    expect(result.current.size).toBe(100)
    expect(result.current.sort).toBe('name,asc')
    expect(result.current.query).toEqual({
      page: 2,
      size: 100,
      sort: 'name,asc',
      q: 'budi',
      studyProgramId: 'p1',
    })
  })

  it('mengubah filter/pencarian mengembalikan ke halaman pertama', () => {
    const { result, search } = setup('/mahasiswa?page=3')
    act(() => result.current.setQuery('  siti '))
    expect(result.current.page).toBe(0)
    expect(result.current.q).toBe('siti')
    expect(search()).toBe('?q=siti')

    act(() => result.current.setPage(4))
    expect(search()).toBe('?q=siti&page=4')
    act(() => result.current.setFilter('studyProgramId', 'p9'))
    expect(result.current.page).toBe(0)
    expect(result.current.filters.studyProgramId).toBe('p9')
  })
})
