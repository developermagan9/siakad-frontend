import { Plus, Search, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import { useRoles } from '@/features/roles/api'
import { useUsers, type UserListQuery, type UserSummary } from '@/features/users/api'
import { CreateUserDialog } from '@/features/users/CreateUserDialog'
import { RoleBadges, UserStatusBadges } from '@/features/users/components'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { EmptyState } from '@/shared/components/empty-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { PageHeader } from '@/shared/components/page-header'
import { SelectField } from '@/shared/components/select-field'
import { TextField } from '@/shared/components/text-field'
import type { Option } from '@/shared/components/types'
import { useBoolean } from '@/shared/hooks/use-boolean'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { formatDateTime, formatRelative } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

const STATUS_OPTIONS: Option[] = [
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'DISABLED', label: 'Nonaktif' },
  { value: 'LOCKED', label: 'Terkunci' },
]

const columns: DataTableColumn<UserSummary>[] = [
  {
    id: 'fullName',
    header: 'Pengguna',
    sortable: true,
    className: 'min-w-52',
    cell: (u) => (
      <div className="grid min-w-0 gap-0.5">
        <Link
          to={`/pengguna/${u.id}`}
          className="truncate font-medium text-foreground hover:underline"
        >
          {u.fullName}
        </Link>
        <span className="truncate text-xs text-muted-foreground">
          {u.username}
          {u.email ? ` · ${u.email}` : ''}
        </span>
      </div>
    ),
  },
  {
    id: 'roles',
    header: 'Peran',
    className: 'min-w-40',
    cell: (u) => <RoleBadges roles={u.roles} />,
  },
  {
    id: 'status',
    header: 'Status',
    sortable: true,
    className: 'min-w-32',
    cell: (u) => <UserStatusBadges user={u} />,
  },
  {
    id: 'lastLoginAt',
    header: 'Login terakhir',
    sortable: true,
    className: 'w-40 whitespace-nowrap',
    cell: (u) =>
      u.lastLoginAt ? (
        <span title={formatDateTime(u.lastLoginAt)}>{formatRelative(u.lastLoginAt)}</span>
      ) : (
        <span className="text-muted-foreground">Belum pernah</span>
      ),
  },
]

export function UsersPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('user:write')
  const canReadRoles = hasPermission('role:read')
  const createDialog = useBoolean()
  const list = useListParams({
    defaultSort: 'fullName,asc',
    filters: ['status', 'roleId'] as const,
  })
  const users = useUsers(list.query as UserListQuery)
  const roles = useRoles(canReadRoles)
  // Filter baru diterapkan saat tombol Cari ditekan, bukan saat dipilih.
  const filters = useListFilterForm(
    list,
    { q: '', status: '', roleId: '' },
    { onUnchanged: () => void users.refetch() },
  )

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Pengguna"
        description="Kelola akun, peran, status, dan keamanan pengguna SIAKAD."
        actions={
          canWrite && (
            <Button onClick={createDialog.setTrue}>
              <Plus />
              Tambah pengguna
            </Button>
          )
        }
      />

      <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
        <TextField
          control={filters.control}
          name="q"
          label="Kata kunci"
          type="search"
          icon={Search}
          placeholder="Nama, username, atau email"
        />
        <SelectField
          control={filters.control}
          name="status"
          label="Status"
          allLabel="Semua status"
          options={STATUS_OPTIONS}
        />
        {canReadRoles && (
          <SelectField
            control={filters.control}
            name="roleId"
            label="Peran"
            allLabel="Semua peran"
            options={(roles.data ?? []).map((r) => ({ value: r.id, label: r.name }))}
          />
        )}
      </FilterBar>

      <DataTable
        caption="Daftar pengguna"
        columns={columns}
        getRowId={(u) => u.id}
        rows={users.data?.items}
        totalItems={users.data?.totalItems}
        page={list.page}
        size={list.size}
        sort={list.sort}
        onPageChange={list.setPage}
        onSizeChange={list.setSize}
        onSortChange={list.setSort}
        isLoading={users.isPending}
        isFetching={users.isFetching}
        error={users.error}
        onRetry={() => void users.refetch()}
        empty={
          <EmptyState
            icon={UserRound}
            title={filters.isActive ? 'Tidak ada pengguna yang cocok' : 'Belum ada pengguna'}
            description={
              filters.isActive ? 'Ubah kata kunci atau filter, lalu tekan Cari.' : undefined
            }
          />
        }
      />

      {canWrite && (
        <CreateUserDialog open={createDialog.value} onOpenChange={createDialog.setValue} />
      )}
    </div>
  )
}
