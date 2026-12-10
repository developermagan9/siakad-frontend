import { describe, expect, it } from 'vitest'
import { canAssignRole, selfServiceChecker, type Permission } from '@/features/roles/api'

const catalog = [
  { code: 'student:read', selfService: false },
  { code: 'student:read_own', selfService: true },
] as Permission[]

describe('canAssignRole', () => {
  const admin = {
    isSuperAdmin: false,
    hasPermission: (p: string) => p === 'student:read',
    isSelfService: selfServiceChecker(catalog),
  }

  it('izin swalayan tidak perlu dimiliki aktor', () => {
    expect(canAssignRole({ code: 'MAHASISWA', permissions: ['student:read_own'] }, admin)).toBe(
      true,
    )
  })

  it('izin biasa harus dimiliki aktor', () => {
    expect(
      canAssignRole({ code: 'X', permissions: ['student:read', 'student:write'] }, admin),
    ).toBe(false)
  })

  it('SUPER_ADMIN hanya oleh Super Admin', () => {
    expect(canAssignRole({ code: 'SUPER_ADMIN', permissions: [] }, admin)).toBe(false)
    expect(
      canAssignRole({ code: 'SUPER_ADMIN', permissions: [] }, { ...admin, isSuperAdmin: true }),
    ).toBe(true)
  })

  it('katalog belum dimuat → tidak ada izin swalayan', () => {
    expect(selfServiceChecker(undefined)('student:read_own')).toBe(false)
  })
})
