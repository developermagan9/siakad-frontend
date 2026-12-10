import { DoorOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/app/auth/useAuth'
import {
  useDeleteRoom,
  useRooms,
  useSaveRoom,
  type Room,
  type RoomListQuery,
} from '@/features/rooms/api'
import {
  floorLabel,
  ROOM_STATUS_OPTIONS,
  ROOM_TYPE_LABEL,
  ROOM_TYPE_OPTIONS,
} from '@/features/rooms/labels'
import { roomBody, roomFormValues, roomSchema } from '@/features/rooms/schema'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { EmptyState } from '@/shared/components/empty-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { PageHeader } from '@/shared/components/page-header'
import { RowActions } from '@/shared/components/row-actions'
import { SelectField } from '@/shared/components/select-field'
import { TextareaField } from '@/shared/components/textarea-field'
import { TextField } from '@/shared/components/text-field'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { formatNumber } from '@/shared/lib/format'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'

type Dialog = { open: boolean; room?: Room }

/**
 * Halaman Ruang Kuliah: daftar (filter Cari/Reset, sort, paginasi di URL) + dialog tambah/ubah +
 * hapus dengan konfirmasi. Contoh tutorial "menambah fitur" (lihat DEVELOPMENT.md).
 */
export function RoomsPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('room:write')
  const [dialog, setDialog] = useState<Dialog>({ open: false })
  const remove = useDeleteRoom()

  // State daftar disimpan di URL (?q=&type=&page=…) → bisa di-bookmark dan tombol Back bekerja.
  const list = useListParams({
    defaultSort: 'code,asc',
    filters: ['type', 'status', 'minCapacity'] as const,
  })
  const rooms = useRooms(list.query as RoomListQuery)
  // Filter hanya diterapkan saat tombol Cari ditekan (bukan saat diketik/dipilih).
  const filters = useListFilterForm(
    list,
    { q: '', type: '', status: '', minCapacity: '' },
    { onUnchanged: () => void rooms.refetch() },
  )

  const columns: DataTableColumn<Room>[] = [
    {
      id: 'code',
      header: 'Kode',
      sortable: true,
      className: 'w-32',
      cell: (r) => <span className="font-mono text-xs">{r.code}</span>,
    },
    {
      id: 'name',
      header: 'Ruang',
      sortable: true,
      className: 'min-w-52',
      cell: (r) => (
        <div className="grid min-w-0 gap-0.5">
          <span className="truncate font-medium">{r.name}</span>
          {r.notes && <span className="truncate text-xs text-muted-foreground">{r.notes}</span>}
        </div>
      ),
    },
    {
      id: 'building',
      header: 'Lokasi',
      sortable: true,
      className: 'min-w-40',
      cell: (r) => (
        <div className="grid gap-0.5">
          <span>{r.building}</span>
          <span className="text-xs text-muted-foreground">{floorLabel(r.floor)}</span>
        </div>
      ),
    },
    {
      id: 'type',
      header: 'Tipe',
      className: 'w-36',
      cell: (r) => ROOM_TYPE_LABEL[r.type],
    },
    {
      id: 'capacity',
      header: 'Kapasitas',
      sortable: true,
      align: 'right',
      className: 'w-28 tabular-nums',
      cell: (r) => formatNumber(r.capacity),
    },
    {
      id: 'status',
      header: 'Status',
      className: 'w-28',
      cell: (r) =>
        r.status === 'ACTIVE' ? (
          <Badge variant="outline" className="border-status-good/40 text-status-good">
            <span className="size-1.5 rounded-full bg-status-good" aria-hidden />
            Aktif
          </Badge>
        ) : (
          <Badge variant="secondary">
            <span className="size-1.5 rounded-full bg-status-neutral" aria-hidden />
            Nonaktif
          </Badge>
        ),
    },
    ...(canWrite
      ? [
          {
            id: 'actions',
            header: <span className="sr-only">Aksi</span>,
            align: 'right' as const,
            className: 'w-14',
            cell: (r: Room) => (
              <RowActions
                label={r.name}
                actions={[
                  {
                    label: 'Ubah',
                    icon: Pencil,
                    onSelect: () => setDialog({ open: true, room: r }),
                  },
                  {
                    label: 'Hapus',
                    icon: Trash2,
                    destructive: true,
                    confirm: {
                      title: `Hapus ${r.name}?`,
                      description:
                        'Ruang yang dihapus tidak dapat dikembalikan. Bila hanya tidak dipakai sementara, ubah statusnya menjadi Nonaktif.',
                      confirmText: 'Hapus',
                      destructive: true,
                    },
                    onSelect: async () => {
                      try {
                        await remove.mutateAsync(r.id)
                        notify.success(`${r.name} dihapus`)
                      } catch (err) {
                        notify.error(err)
                      }
                    },
                  },
                ]}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Ruang Kuliah"
        description="Ruang kelas, laboratorium, aula, dan ruang seminar beserta kapasitasnya."
        actions={
          canWrite && (
            <Button onClick={() => setDialog({ open: true })}>
              <Plus />
              Tambah ruang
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
          placeholder="Kode, nama, atau gedung"
        />
        <SelectField
          control={filters.control}
          name="type"
          label="Tipe"
          allLabel="Semua tipe"
          options={ROOM_TYPE_OPTIONS}
        />
        <SelectField
          control={filters.control}
          name="status"
          label="Status"
          allLabel="Semua status"
          options={ROOM_STATUS_OPTIONS}
        />
        <TextField
          control={filters.control}
          name="minCapacity"
          label="Kapasitas minimal"
          type="number"
          inputMode="numeric"
          placeholder="Mis. 40"
        />
      </FilterBar>

      <DataTable
        caption="Daftar ruang kuliah"
        columns={columns}
        getRowId={(r) => r.id}
        rows={rooms.data?.items}
        totalItems={rooms.data?.totalItems}
        page={list.page}
        size={list.size}
        sort={list.sort}
        onPageChange={list.setPage}
        onSizeChange={list.setSize}
        onSortChange={list.setSort}
        isLoading={rooms.isPending}
        isFetching={rooms.isFetching}
        error={rooms.error}
        onRetry={() => void rooms.refetch()}
        empty={
          <EmptyState
            icon={DoorOpen}
            title={filters.isActive ? 'Tidak ada ruang yang cocok' : 'Belum ada ruang kuliah'}
            description={
              filters.isActive ? 'Ubah kata kunci atau filter, lalu tekan Cari.' : undefined
            }
          />
        }
      />

      {canWrite && (
        <FormDialog
          open={dialog.open}
          onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
          title={dialog.room ? `Ubah ${dialog.room.name}` : 'Tambah ruang kuliah'}
        >
          <RoomForm room={dialog.room} onDone={() => setDialog((d) => ({ ...d, open: false }))} />
        </FormDialog>
      )}
    </div>
  )
}

function RoomForm({ room, onDone }: { room?: Room; onDone: () => void }) {
  const save = useSaveRoom()
  const form = useZodForm(roomSchema, { defaultValues: roomFormValues(room) })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await save.mutateAsync({
        ...roomBody(v),
        id: room?.id,
        status: v.status,
        version: room?.version,
      })
      notify.success(room ? 'Ruang disimpan' : `${v.name} ditambahkan`)
      onDone()
    } catch (err) {
      // Error per field dari backend (mis. ROOM_CODE_TAKEN → field code) dipasang ke input-nya.
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={room ? 'Simpan' : 'Tambah ruang'}
      pending={save.isPending}
    >
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <TextField
          control={form.control}
          name="code"
          label="Kode"
          autoComplete="off"
          autoFocus
          className="font-mono uppercase"
          transform={(v) => v.toUpperCase().replace(/\s+/g, '')}
        />
        <TextField
          control={form.control}
          name="name"
          label="Nama ruang"
          placeholder="Ruang Kuliah 201"
          autoComplete="off"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <TextField
          control={form.control}
          name="building"
          label="Gedung"
          placeholder="Gedung K"
          autoComplete="off"
        />
        <TextField
          control={form.control}
          name="floor"
          label="Lantai (opsional)"
          type="number"
          inputMode="numeric"
          description="0 = dasar"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField control={form.control} name="type" label="Tipe" options={ROOM_TYPE_OPTIONS} />
        <TextField
          control={form.control}
          name="capacity"
          label="Kapasitas (orang)"
          type="number"
          inputMode="numeric"
        />
      </div>
      {room && (
        <SelectField
          control={form.control}
          name="status"
          label="Status"
          description="Nonaktifkan ruang yang sedang direnovasi atau tidak dipakai."
          options={ROOM_STATUS_OPTIONS}
        />
      )}
      <TextareaField
        control={form.control}
        name="notes"
        label="Catatan (opsional)"
        placeholder="Fasilitas: proyektor, AC, papan tulis"
        rows={2}
        maxLength={500}
      />
    </FormDialogForm>
  )
}
