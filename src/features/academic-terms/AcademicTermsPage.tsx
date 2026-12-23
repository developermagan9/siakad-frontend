import { CalendarCheck2, CalendarRange, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/app/auth/useAuth'
import {
  useAcademicTerms,
  useActivateAcademicTerm,
  useActiveAcademicTerm,
  useDeleteAcademicTerm,
  useSaveAcademicTerm,
  type AcademicTerm,
  type AcademicTermListQuery,
  type KrsStatus,
} from '@/features/academic-terms/api'
import {
  KRS_STATUS_LABEL,
  SEMESTER_OPTIONS,
  startYearOptions,
} from '@/features/academic-terms/labels'
import {
  academicTermBody,
  academicTermFormValues,
  academicTermSchema,
} from '@/features/academic-terms/schema'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { DescriptionList } from '@/shared/components/description-list'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { PageHeader } from '@/shared/components/page-header'
import { RowActions } from '@/shared/components/row-actions'
import { SectionCard } from '@/shared/components/section-card'
import { SelectField } from '@/shared/components/select-field'
import { TextField } from '@/shared/components/text-field'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { formatDateRange } from '@/shared/lib/format'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

type Dialog = { open: boolean; term?: AcademicTerm }

/**
 * Halaman Periode Akademik: ringkasan periode aktif, daftar periode (filter, sort, paginasi di
 * URL), dialog tambah/ubah, aktifkan (hanya satu periode aktif), dan hapus.
 */
export function AcademicTermsPage() {
  const { hasPermission } = useAuth()
  const canWrite = hasPermission('academic_term:write')
  const [dialog, setDialog] = useState<Dialog>({ open: false })
  const remove = useDeleteAcademicTerm()
  const activate = useActivateAcademicTerm()

  const list = useListParams({
    defaultSort: 'code,desc',
    filters: ['semester', 'startYear'] as const,
  })
  const terms = useAcademicTerms(list.query as AcademicTermListQuery)
  const filters = useListFilterForm(
    list,
    { q: '', semester: '', startYear: '' },
    { onUnchanged: () => void terms.refetch() },
  )

  const columns: DataTableColumn<AcademicTerm>[] = [
    {
      id: 'code',
      header: 'Kode',
      sortable: true,
      className: 'w-24',
      cell: (t) => <span className="font-mono text-xs">{t.code}</span>,
    },
    {
      id: 'name',
      header: 'Periode',
      className: 'min-w-52',
      cell: (t) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{t.name}</span>
          {t.isActive && <ActiveBadge />}
        </div>
      ),
    },
    {
      id: 'startDate',
      header: 'Perkuliahan',
      sortable: true,
      className: 'min-w-56',
      cell: (t) => formatDateRange(t.startDate, t.endDate),
    },
    {
      id: 'krs',
      header: 'KRS',
      className: 'min-w-60',
      cell: (t) => (
        <div className="grid gap-1">
          <KrsBadge status={t.krsStatus} />
          {t.krsStartDate && (
            <span className="text-xs text-muted-foreground">
              {formatDateRange(t.krsStartDate, t.krsEndDate)}
            </span>
          )}
        </div>
      ),
    },
    ...(canWrite
      ? [
          {
            id: 'actions',
            header: <span className="sr-only">Aksi</span>,
            align: 'right' as const,
            className: 'w-14',
            cell: (t: AcademicTerm) => (
              <RowActions
                label={t.name}
                actions={[
                  {
                    label: 'Jadikan periode aktif',
                    icon: CalendarCheck2,
                    hidden: t.isActive,
                    confirm: {
                      title: `Aktifkan ${t.name}?`,
                      description:
                        'Periode yang sedang aktif akan otomatis dinonaktifkan. Periode aktif dipakai sebagai acuan jadwal, KRS, dan nilai.',
                      confirmText: 'Aktifkan',
                    },
                    onSelect: async () => {
                      try {
                        await activate.mutateAsync(t.id)
                        notify.success(`${t.name} kini menjadi periode aktif`)
                      } catch (err) {
                        notify.error(err)
                      }
                    },
                  },
                  {
                    label: 'Ubah',
                    icon: Pencil,
                    onSelect: () => setDialog({ open: true, term: t }),
                  },
                  {
                    label: 'Hapus',
                    icon: Trash2,
                    destructive: true,
                    // Periode aktif tidak bisa dihapus (backend: 409 ACADEMIC_TERM_ACTIVE).
                    hidden: t.isActive,
                    confirm: {
                      title: `Hapus ${t.name}?`,
                      description: 'Periode yang dihapus tidak dapat dikembalikan.',
                      confirmText: 'Hapus',
                      destructive: true,
                    },
                    onSelect: async () => {
                      try {
                        await remove.mutateAsync(t.id)
                        notify.success(`${t.name} dihapus`)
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
        title="Periode Akademik"
        description="Tahun akademik dan semester, periode yang sedang aktif, serta jadwal pengisian KRS."
        actions={
          canWrite && (
            <Button onClick={() => setDialog({ open: true })}>
              <Plus />
              Tambah periode
            </Button>
          )
        }
      />

      <ActiveTermCard />

      <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
        <TextField
          control={filters.control}
          name="q"
          label="Kata kunci"
          type="search"
          icon={Search}
          placeholder="Kode atau tahun, mis. 20261 atau 2026/2027"
        />
        <SelectField
          control={filters.control}
          name="startYear"
          label="Tahun akademik"
          allLabel="Semua tahun"
          options={startYearOptions()}
        />
        <SelectField
          control={filters.control}
          name="semester"
          label="Semester"
          allLabel="Semua semester"
          options={SEMESTER_OPTIONS}
        />
      </FilterBar>

      <DataTable
        caption="Daftar periode akademik"
        columns={columns}
        getRowId={(t) => t.id}
        rows={terms.data?.items}
        totalItems={terms.data?.totalItems}
        page={list.page}
        size={list.size}
        sort={list.sort}
        onPageChange={list.setPage}
        onSizeChange={list.setSize}
        onSortChange={list.setSort}
        isLoading={terms.isPending}
        isFetching={terms.isFetching}
        error={terms.error}
        onRetry={() => void terms.refetch()}
        empty={
          <EmptyState
            icon={CalendarRange}
            title={filters.isActive ? 'Tidak ada periode yang cocok' : 'Belum ada periode akademik'}
            description={
              filters.isActive
                ? 'Ubah kata kunci atau filter, lalu tekan Cari.'
                : canWrite
                  ? 'Tambahkan periode, lalu jadikan salah satunya periode aktif.'
                  : undefined
            }
          />
        }
      />

      {canWrite && (
        <FormDialog
          open={dialog.open}
          onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
          title={dialog.term ? `Ubah ${dialog.term.name}` : 'Tambah periode akademik'}
        >
          <AcademicTermForm
            term={dialog.term}
            onDone={() => setDialog((d) => ({ ...d, open: false }))}
          />
        </FormDialog>
      )}
    </div>
  )
}

/** Ringkasan periode aktif (dibaca dari GET /academic-terms/active). */
function ActiveTermCard() {
  const active = useActiveAcademicTerm()

  if (active.isPending) {
    return <Skeleton className="h-36 rounded-xl" />
  }
  if (active.isError) {
    return <ErrorState error={active.error} onRetry={() => void active.refetch()} />
  }
  const term = active.data
  if (!term) {
    return (
      <SectionCard title="Belum ada periode aktif">
        <p className="text-sm text-muted-foreground">
          Jadwal, KRS, dan nilai membutuhkan periode aktif. Pilih{' '}
          <span className="font-medium text-foreground">Jadikan periode aktif</span> pada salah satu
          periode di bawah.
        </p>
      </SectionCard>
    )
  }
  return (
    <SectionCard
      title={
        <span className="flex flex-wrap items-center gap-2">
          {term.name}
          <ActiveBadge />
        </span>
      }
      description={`Kode ${term.code}`}
    >
      <DescriptionList
        labelWidth="9rem"
        items={[
          { label: 'Perkuliahan', value: formatDateRange(term.startDate, term.endDate) },
          {
            label: 'Pengisian KRS',
            value: (
              <span className="flex flex-wrap items-center gap-2">
                {formatDateRange(term.krsStartDate, term.krsEndDate, 'Belum dijadwalkan')}
                <KrsBadge status={term.krsStatus} />
              </span>
            ),
          },
        ]}
      />
    </SectionCard>
  )
}

function ActiveBadge() {
  return (
    <Badge variant="outline" className="border-brand/40 text-brand">
      <span className="size-1.5 rounded-full bg-brand" aria-hidden />
      Aktif
    </Badge>
  )
}

/** Status KRS: warna selalu disertai label teks (tidak pernah warna saja). */
function KrsBadge({ status }: { status: KrsStatus }) {
  const open = status === 'OPEN'
  return (
    <Badge
      variant={open ? 'outline' : 'secondary'}
      className={open ? 'w-fit border-status-good/40 text-status-good' : 'w-fit'}
    >
      <span
        className={
          open ? 'size-1.5 rounded-full bg-status-good' : 'size-1.5 rounded-full bg-status-neutral'
        }
        aria-hidden
      />
      {KRS_STATUS_LABEL[status]}
    </Badge>
  )
}

function AcademicTermForm({ term, onDone }: { term?: AcademicTerm; onDone: () => void }) {
  const save = useSaveAcademicTerm()
  const form = useZodForm(academicTermSchema, { defaultValues: academicTermFormValues(term) })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      const saved = await save.mutateAsync({
        ...academicTermBody(v),
        id: term?.id,
        version: term?.version,
      })
      notify.success(term ? 'Periode disimpan' : `${saved.name} ditambahkan`)
      onDone()
    } catch (err) {
      // Error per field dari backend (mis. ACADEMIC_TERM_EXISTS → field semester).
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm
      onSubmit={onSubmit}
      submitLabel={term ? 'Simpan' : 'Tambah periode'}
      pending={save.isPending}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          control={form.control}
          name="startYear"
          label="Tahun akademik"
          options={startYearOptions()}
        />
        <SelectField
          control={form.control}
          name="semester"
          label="Semester"
          options={SEMESTER_OPTIONS}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField control={form.control} name="startDate" label="Perkuliahan mulai" type="date" />
        <TextField control={form.control} name="endDate" label="Perkuliahan selesai" type="date" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          control={form.control}
          name="krsStartDate"
          label="KRS dibuka (opsional)"
          type="date"
        />
        <TextField
          control={form.control}
          name="krsEndDate"
          label="KRS ditutup (opsional)"
          type="date"
          description="Kosongkan keduanya bila jadwal KRS belum ditentukan."
        />
      </div>
    </FormDialogForm>
  )
}
