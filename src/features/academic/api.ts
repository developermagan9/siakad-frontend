import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '@/shared/api/client'
import type { components, operations } from '@/shared/api/schema'

type Schemas = components['schemas']
export type Faculty = Schemas['Faculty']
export type StudyProgram = Schemas['StudyProgram']
export type StudyProgramLevel = Schemas['StudyProgramLevel']
export type Lecturer = Schemas['Lecturer']
export type StudentSummary = Schemas['StudentSummary']
export type StudentDetail = Schemas['StudentDetail']
export type StudentStatus = Schemas['StudentStatus']
export type StudentActivation = Schemas['StudentActivation']
export type CreateStudentInput = Schemas['CreateStudentRequest']
export type UpdateStudentInput = Schemas['UpdateStudentRequest']
export type LecturerListQuery = NonNullable<operations['listLecturers']['parameters']['query']>
export type StudentListQuery = NonNullable<operations['listStudents']['parameters']['query']>

export const academicKeys = {
  faculties: ['faculties'] as const,
  studyPrograms: ['study-programs'] as const,
  lecturers: ['lecturers'] as const,
  students: ['students'] as const,
  myStudent: ['me', 'student'] as const,
}

// ---- Fakultas & program studi ----------------------------------------------------------------

export function useFaculties(enabled = true) {
  return useQuery({
    queryKey: academicKeys.faculties,
    queryFn: () => unwrap(api.GET('/api/v1/faculties')),
    enabled,
  })
}

export function useStudyPrograms(enabled = true) {
  return useQuery({
    queryKey: academicKeys.studyPrograms,
    queryFn: () => unwrap(api.GET('/api/v1/study-programs')),
    staleTime: 5 * 60_000,
    enabled,
  })
}

function useInvalidateUnits() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: academicKeys.faculties }),
      qc.invalidateQueries({ queryKey: academicKeys.studyPrograms }),
    ])
}

export function useSaveFaculty() {
  const invalidate = useInvalidateUnits()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (v: { id?: string; code: string; name: string; version?: number }) =>
      v.id
        ? unwrap(
            api.PATCH('/api/v1/faculties/{id}', {
              params: { path: { id: v.id } },
              body: { code: v.code, name: v.name, version: v.version ?? 0 },
            }),
          )
        : unwrap(api.POST('/api/v1/faculties', { body: { code: v.code, name: v.name } })),
    onSuccess: invalidate,
  })
}

export function useDeleteFaculty() {
  const invalidate = useInvalidateUnits()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/faculties/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  })
}

export function useSaveStudyProgram() {
  const invalidate = useInvalidateUnits()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (v: {
      id?: string
      facultyId: string
      code: string
      name: string
      level: StudyProgramLevel
      version?: number
    }) => {
      const body = { facultyId: v.facultyId, code: v.code, name: v.name, level: v.level }
      return v.id
        ? unwrap(
            api.PATCH('/api/v1/study-programs/{id}', {
              params: { path: { id: v.id } },
              body: { ...body, version: v.version ?? 0 },
            }),
          )
        : unwrap(api.POST('/api/v1/study-programs', { body }))
    },
    onSuccess: invalidate,
  })
}

export function useDeleteStudyProgram() {
  const invalidate = useInvalidateUnits()
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE('/api/v1/study-programs/{id}', { params: { path: { id } } })),
    onSuccess: invalidate,
  })
}

// ---- Dosen -----------------------------------------------------------------------------------

export function useLecturers(query: LecturerListQuery, enabled = true) {
  return useQuery({
    queryKey: [...academicKeys.lecturers, 'list', query],
    queryFn: () => unwrap(api.GET('/api/v1/lecturers', { params: { query } })),
    placeholderData: keepPreviousData,
    enabled,
  })
}

/** Semua dosen aktif untuk pilihan dosen wali. */
export function useLecturerOptions(enabled = true) {
  return useLecturers({ size: 100, status: 'ACTIVE', sort: 'fullName,asc' }, enabled)
}

export function useSaveLecturer() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (v: {
      id?: string
      nidn: string | null
      fullName: string
      email: string | null
      studyProgramId: string | null
      status?: 'ACTIVE' | 'INACTIVE'
      version?: number
    }) => {
      const body = {
        nidn: v.nidn,
        fullName: v.fullName,
        email: v.email,
        studyProgramId: v.studyProgramId,
      }
      return v.id
        ? unwrap(
            api.PATCH('/api/v1/lecturers/{id}', {
              params: { path: { id: v.id } },
              body: { ...body, status: v.status ?? 'ACTIVE', version: v.version ?? 0 },
            }),
          )
        : unwrap(api.POST('/api/v1/lecturers', { body }))
    },
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: academicKeys.lecturers }),
        qc.invalidateQueries({ queryKey: academicKeys.studyPrograms }),
        qc.invalidateQueries({ queryKey: academicKeys.faculties }),
      ]),
  })
}

// ---- Mahasiswa -------------------------------------------------------------------------------

export function useStudents(query: StudentListQuery) {
  return useQuery({
    queryKey: [...academicKeys.students, 'list', query],
    queryFn: () => unwrap(api.GET('/api/v1/students', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: [...academicKeys.students, 'detail', id],
    queryFn: () => unwrap(api.GET('/api/v1/students/{id}', { params: { path: { id } } })),
  })
}

export function useMyStudent(enabled = true) {
  return useQuery({
    queryKey: academicKeys.myStudent,
    queryFn: () => unwrap(api.GET('/api/v1/me/student')),
    enabled,
  })
}

function useInvalidateStudents() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: academicKeys.students }),
      qc.invalidateQueries({ queryKey: academicKeys.lecturers }),
      qc.invalidateQueries({ queryKey: academicKeys.studyPrograms }),
      qc.invalidateQueries({ queryKey: academicKeys.faculties }),
      qc.invalidateQueries({ queryKey: ['users'] }),
    ])
}

export function useCreateStudent() {
  const invalidate = useInvalidateStudents()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (body: CreateStudentInput) => unwrap(api.POST('/api/v1/students', { body })),
    onSuccess: invalidate,
  })
}

export function useUpdateStudent() {
  const invalidate = useInvalidateStudents()
  return useMutation({
    meta: { silentError: true },
    mutationFn: ({ id, body }: { id: string; body: UpdateStudentInput }) =>
      unwrap(api.PATCH('/api/v1/students/{id}', { params: { path: { id } }, body })),
    onSuccess: invalidate,
  })
}

export function useResendActivation() {
  const invalidate = useInvalidateStudents()
  return useMutation({
    meta: { silentError: true },
    mutationFn: (id: string) =>
      unwrap(api.POST('/api/v1/students/{id}/activation', { params: { path: { id } } })),
    onSuccess: invalidate,
  })
}

export function useCreateLecturerAccount() {
  const qc = useQueryClient()
  return useMutation({
    meta: { silentError: true },
    mutationFn: ({ id, username }: { id: string; username: string }) =>
      unwrap(
        api.POST('/api/v1/lecturers/{id}/account', {
          params: { path: { id } },
          body: { username },
        }),
      ),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: academicKeys.lecturers }),
        qc.invalidateQueries({ queryKey: ['users'] }),
      ]),
  })
}
