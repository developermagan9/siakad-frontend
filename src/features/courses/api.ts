import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '@/shared/api/client'
import type { components, operations } from '@/shared/api/schema'

export type Course = components['schemas']['Course']
export type CourseType = components['schemas']['CourseType']
export type CourseStatus = components['schemas']['CourseStatus']
export type CourseListQuery = NonNullable<operations['listCourses']['parameters']['query']>
export type CourseInput = components['schemas']['CreateCourseRequest']

export const courseKeys = {
  all: ['courses'] as const,
  list: (query: CourseListQuery) => ['courses', 'list', query] as const,
}

export function useCourses(query: CourseListQuery, enabled = true) {
  return useQuery({
    queryKey: courseKeys.list(query),
    queryFn: () => unwrap(api.GET('/api/v1/courses', { params: { query } })),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useSaveCourse() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (v: CourseInput & { id?: string; status?: CourseStatus; version?: number }) => {
      const { id, status, version, ...body } = v
      return id
        ? unwrap(
            api.PATCH('/api/v1/courses/{id}', {
              params: { path: { id } },
              body: { ...body, status: status ?? 'ACTIVE', version: version ?? 0 },
            }),
          )
        : unwrap(api.POST('/api/v1/courses', { body }))
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courseKeys.all }),
  })
}

export function useDeleteCourse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/courses/{id}', { params: { path: { id } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: courseKeys.all }),
  })
}
