import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { z } from 'zod'
import { ApiError } from '@/shared/api/client'
import { ActionButton } from '@/shared/components/action-button'
import { CheckboxGroupField } from '@/shared/components/checkbox-group-field'
import { useConfirm } from '@/shared/components/confirm/confirm-context'
import { DataTable } from '@/shared/components/data-table/data-table'
import type { DataTableColumn } from '@/shared/components/data-table/types'
import { DescriptionList } from '@/shared/components/description-list'
import { EmptyState } from '@/shared/components/empty-state'
import { ErrorState } from '@/shared/components/error-state'
import { FilterBar } from '@/shared/components/filter-bar'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { LoadingButton } from '@/shared/components/loading-button'
import { PageHeader } from '@/shared/components/page-header'
import { PasswordField } from '@/shared/components/password-field'
import { RowActions } from '@/shared/components/row-actions'
import { SectionCard } from '@/shared/components/section-card'
import { SelectField } from '@/shared/components/select-field'
import { TextareaField } from '@/shared/components/textarea-field'
import { TextField } from '@/shared/components/text-field'
import type { Option } from '@/shared/components/types'
import { useBoolean } from '@/shared/hooks/use-boolean'
import { useCopyToClipboard } from '@/shared/hooks/use-copy-to-clipboard'
import { useListFilterForm } from '@/shared/hooks/use-list-filter-form'
import { useListParams } from '@/shared/hooks/use-list-params'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'

/**
 * Katalog komponen & hooks bersama (HANYA dev, /_dev/komponen). Semua data di sini palsu.
 * Jadikan contoh saat membuat halaman baru.
 */
export function ComponentsShowcasePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Katalog Komponen"
        description="Komponen dan hooks bersama untuk membangun halaman SIA. Hanya tampil saat development."
        actions={<Badge variant="outline">src/shared</Badge>}
      />
      <div className="grid gap-6 @5xl/main:grid-cols-2">
        <ButtonsDemo />
        <ToastDemo />
        <FormDemo />
        <div className="space-y-6">
          <DialogsDemo />
          <DetailDemo />
        </div>
        <StatesDemo />
      </div>
      <TableDemo />
    </div>
  )
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function ButtonsDemo() {
  const saving = useBoolean()
  const { copied, copy } = useCopyToClipboard()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tombol</CardTitle>
        <CardDescription>
          LoadingButton, ActionButton (konfirmasi + toast), useBoolean
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <LoadingButton loading={saving.value} loadingText="Menyimpan…" onClick={saving.setTrue}>
          Simpan
        </LoadingButton>
        <Button variant="outline" onClick={saving.setFalse} disabled={!saving.value}>
          Reset
        </Button>
        <ActionButton
          variant="secondary"
          successMessage="KRS berhasil diajukan"
          onAction={() => wait(1200)}
        >
          Ajukan KRS
        </ActionButton>
        <ActionButton
          variant="destructive"
          confirm={{
            title: 'Kunci nilai kelas IF201-A?',
            description: 'Nilai yang dikunci hanya bisa direvisi admin prodi dengan alasan.',
            confirmText: 'Kunci nilai',
            destructive: true,
          }}
          successMessage="Nilai dikunci"
          onAction={() => wait(800)}
        >
          Kunci Nilai
        </ActionButton>
        <Button variant="ghost" onClick={() => void copy('2026-12-05-ABC123')}>
          {copied ? 'Tersalin ✓' : 'Salin kode'}
        </Button>
      </CardContent>
    </Card>
  )
}

function ToastDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Toast (notify)</CardTitle>
        <CardDescription>
          Pesan error otomatis dari ApiError, lengkap dengan kode referensi
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => notify.success('Data tersimpan')}>
          Sukses
        </Button>
        <Button variant="outline" onClick={() => notify.info('Masa KRS dibuka besok')}>
          Info
        </Button>
        <Button variant="outline" onClick={() => notify.warning('SKS melebihi batas anjuran')}>
          Peringatan
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            notify.error(
              new ApiError(422, 'Prasyarat belum terpenuhi', {
                detail: 'Mata kuliah IF301 mensyaratkan IF201 dengan nilai minimum C.',
                traceId: '9f2c1a7e',
              }),
            )
          }
        >
          Error API
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            notify.promise(wait(1500), {
              loading: 'Membuat transkrip…',
              success: 'Transkrip siap diunduh',
            })
          }
        >
          Promise
        </Button>
      </CardContent>
    </Card>
  )
}

const LEVEL_OPTIONS: Option[] = [
  { value: 'D3', label: 'Diploma (D3)' },
  { value: 'S1', label: 'Sarjana (S1)' },
  { value: 'S2', label: 'Magister (S2)' },
]

const ACCREDITATION_OPTIONS: Option[] = [
  { value: 'BAN-PT', label: 'BAN-PT', description: 'Badan Akreditasi Nasional' },
  { value: 'LAMEMBA', label: 'LAMEMBA', description: 'Ekonomi, manajemen, bisnis' },
  {
    value: 'ABET',
    label: 'ABET',
    description: 'Internasional (teknik)',
    disabled: true,
    disabledReason: 'Belum tersedia untuk kampus ini.',
  },
]

const programSchema = z.object({
  code: z.string().trim().min(2, 'Minimal 2 karakter').max(20),
  name: z.string().trim().min(3, 'Minimal 3 karakter'),
  level: z.string().min(1, 'Pilih jenjang'),
  description: z.string().max(255),
  pin: z.string().min(6, 'Minimal 6 karakter'),
  accreditation: z.array(z.string()).min(1, 'Pilih minimal satu'),
})

function FormDemo() {
  const form = useZodForm(programSchema, {
    defaultValues: { code: '', name: '', level: '', description: '', pin: '', accreditation: [] },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    await wait(700)
    // Simulasi respons validasi dari backend untuk kode yang sudah dipakai.
    if (values.code === 'TI') {
      const error = new ApiError(400, 'Validasi gagal', {
        fieldErrors: [{ field: 'code', message: 'Kode TI sudah dipakai program studi lain' }],
      })
      if (!applyServerErrors(form, error)) notify.error(error)
      return
    }
    notify.success(`Program studi ${values.name} tersimpan`)
    form.reset()
  })

  return (
    <SectionCard
      title="Form"
      description='TextField, SelectField, TextareaField, PasswordField, CheckboxGroupField + useZodForm + applyServerErrors (coba kode "TI")'
    >
      <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <TextField
          control={form.control}
          name="code"
          label="Kode"
          placeholder="mis. TI"
          transform={(v) => v.toUpperCase()}
        />
        <SelectField
          control={form.control}
          name="level"
          label="Jenjang"
          placeholder="Pilih jenjang"
          options={LEVEL_OPTIONS}
        />
        <div className="sm:col-span-2">
          <TextField
            control={form.control}
            name="name"
            label="Nama program studi"
            description="Sesuai SK pendirian."
            placeholder="mis. Teknik Informatika"
          />
        </div>
        <div className="sm:col-span-2">
          <TextareaField control={form.control} name="description" label="Deskripsi" rows={2} />
        </div>
        <PasswordField
          control={form.control}
          name="pin"
          label="PIN persetujuan"
          autoComplete="new-password"
        />
        <div className="sm:col-span-2">
          <CheckboxGroupField
            control={form.control}
            name="accreditation"
            label="Lembaga akreditasi"
            variant="card"
            options={ACCREDITATION_OPTIONS}
          />
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <LoadingButton
            type="submit"
            loading={form.formState.isSubmitting}
            loadingText="Menyimpan…"
          >
            Simpan
          </LoadingButton>
          <Button type="button" variant="ghost" onClick={() => form.reset()}>
            Batal
          </Button>
        </div>
      </form>
    </SectionCard>
  )
}

const roomSchema = z.object({
  name: z.string().trim().min(1, 'Wajib diisi'),
  capacity: z.string().regex(/^\d+$/, 'Harus angka'),
})

function DialogsDemo() {
  const dialog = useBoolean()
  const confirm = useConfirm()
  return (
    <SectionCard
      title="Dialog"
      description="FormDialog + FormDialogForm, useConfirm (dialog konfirmasi)"
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={dialog.setTrue}>
          <Plus />
          Tambah ruangan
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            const ok = await confirm({
              title: 'Hapus ruangan K-201?',
              description: 'Jadwal yang memakai ruangan ini harus dipindahkan dulu.',
              confirmText: 'Hapus',
              destructive: true,
            })
            notify.info(ok ? 'Dikonfirmasi' : 'Dibatalkan')
          }}
        >
          Konfirmasi (useConfirm)
        </Button>
      </div>
      <FormDialog
        open={dialog.value}
        onOpenChange={dialog.setValue}
        size="sm"
        title="Tambah ruangan"
        description="Isi dialog di-mount ulang setiap dibuka, jadi form selalu bersih."
      >
        <RoomForm onDone={dialog.setFalse} />
      </FormDialog>
    </SectionCard>
  )
}

function RoomForm({ onDone }: { onDone: () => void }) {
  const form = useZodForm(roomSchema, { defaultValues: { name: '', capacity: '' } })
  const onSubmit = form.handleSubmit(async (v) => {
    await wait(600)
    notify.success(`Ruangan ${v.name} tersimpan (simulasi)`)
    onDone()
  })
  return (
    <FormDialogForm onSubmit={onSubmit} submitLabel="Simpan" pending={form.formState.isSubmitting}>
      <TextField control={form.control} name="name" label="Nama ruangan" autoFocus />
      <TextField control={form.control} name="capacity" label="Kapasitas" inputMode="numeric" />
    </FormDialogForm>
  )
}

function DetailDemo() {
  return (
    <SectionCard
      title="Detail"
      description="SectionCard + DescriptionList"
      action={<Badge variant="outline">Aktif</Badge>}
    >
      <DescriptionList
        items={[
          { label: 'NIM', value: '215314001' },
          { label: 'Nama', value: 'Agnes Pratama' },
          { label: 'Program studi', value: 'Teknik Informatika' },
          { label: 'Email', value: 'agnes.pratama@student.usd.ac.id' },
        ]}
      />
    </SectionCard>
  )
}

function StatesDemo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>State kosong & error</CardTitle>
        <CardDescription>EmptyState, ErrorState</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <EmptyState
          className="border"
          title="Belum ada pengumuman"
          description="Pengumuman yang dibuat akan tampil di sini."
          action={
            <Button size="sm">
              <Plus />
              Buat pengumuman
            </Button>
          }
        />
        <ErrorState
          className="border"
          error={new ApiError(503, 'Unavailable', { traceId: '7d1b0c' })}
          onRetry={() => notify.info('Mencoba lagi…')}
        />
      </CardContent>
    </Card>
  )
}

/* --- Tabel: data palsu yang dipaginasi seperti API (dokumen 06, 6.4) --- */

type Student = { id: string; nim: string; name: string; program: string; year: number }
const programs = [
  'Teknik Informatika',
  'Akuntansi',
  'Pendidikan Matematika',
  'Farmasi',
  'Psikologi',
]
const names = [
  'Agnes',
  'Budi',
  'Citra',
  'Dimas',
  'Elisabet',
  'Fransiskus',
  'Gregorius',
  'Hana',
  'Ignatius',
  'Yohana',
]
const students: Student[] = Array.from({ length: 57 }, (_, i) => ({
  id: String(i + 1),
  nim: `2${String(21 + (i % 5))}0${String(1000 + i * 7)}`,
  name: `${names[i % names.length]} ${['Pratama', 'Wijaya', 'Kusuma', 'Santoso'][i % 4]}`,
  program: programs[i % programs.length] ?? '',
  year: 2021 + (i % 5),
}))

async function fakeFetchStudents(query: {
  page: number
  size: number
  sort?: string
  q?: string
  program?: string
}) {
  await wait(450)
  const q = query.q?.toLowerCase()
  let items = students.filter(
    (s) =>
      (!q || s.name.toLowerCase().includes(q) || s.nim.includes(q)) &&
      (!query.program || s.program === query.program),
  )
  if (query.sort) {
    const [field, dir] = query.sort.split(',') as [keyof Student, string]
    items = [...items].sort((a, b) => (a[field] > b[field] ? 1 : -1) * (dir === 'desc' ? -1 : 1))
  }
  const start = query.page * query.size
  return { items: items.slice(start, start + query.size), totalItems: items.length }
}

const studentColumns: DataTableColumn<Student>[] = [
  { id: 'nim', header: 'NIM', sortable: true, className: 'w-36 tabular-nums', cell: (s) => s.nim },
  {
    id: 'name',
    header: 'Nama',
    sortable: true,
    cell: (s) => <span className="font-medium">{s.name}</span>,
  },
  { id: 'program', header: 'Program Studi', cell: (s) => s.program },
  {
    id: 'year',
    header: 'Angkatan',
    sortable: true,
    align: 'right',
    className: 'w-28',
    cell: (s) => s.year,
  },
  {
    id: 'actions',
    header: <span className="sr-only">Aksi</span>,
    className: 'w-12',
    cell: (s) => (
      <RowActions
        label={s.name}
        actions={[
          { label: 'Ubah', icon: Pencil, onSelect: () => notify.info(`Ubah ${s.name}`) },
          {
            label: 'Hapus',
            icon: Trash2,
            destructive: true,
            confirm: {
              title: `Hapus ${s.name}?`,
              description: 'Tindakan ini tidak bisa dibatalkan.',
              destructive: true,
            },
            onSelect: () => notify.success(`${s.name} dihapus (simulasi)`),
          },
        ]}
      />
    ),
  },
]

const PROGRAM_OPTIONS: Option[] = programs.map((p) => ({ value: p, label: p }))

function TableDemo() {
  const list = useListParams({
    defaultSort: 'name,asc',
    defaultSize: 10,
    filters: ['program'] as const,
  })
  const query = useQuery({
    queryKey: ['dev-students', list.query],
    queryFn: () => fakeFetchStudents(list.query),
    placeholderData: keepPreviousData,
  })
  const filters = useListFilterForm(
    list,
    { q: '', program: '' },
    { onUnchanged: () => void query.refetch() },
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tabel data</CardTitle>
        <CardDescription>
          DataTable + useListParams + FilterBar/useListFilterForm (filter baru diterapkan saat Cari)
          + RowActions. State tersimpan di URL (coba refresh / Back).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FilterBar onSubmit={filters.apply} onReset={filters.reset} canReset={filters.canReset}>
          <TextField
            control={filters.control}
            name="q"
            label="Kata kunci"
            type="search"
            icon={Search}
            placeholder="Nama atau NIM"
          />
          <SelectField
            control={filters.control}
            name="program"
            label="Program studi"
            allLabel="Semua program studi"
            options={PROGRAM_OPTIONS}
          />
        </FilterBar>
        <DataTable
          caption="Daftar mahasiswa (contoh)"
          columns={studentColumns}
          getRowId={(s) => s.id}
          rows={query.data?.items}
          totalItems={query.data?.totalItems}
          page={list.page}
          size={list.size}
          sort={list.sort}
          onPageChange={list.setPage}
          onSizeChange={list.setSize}
          onSortChange={list.setSort}
          isLoading={query.isPending}
          isFetching={query.isFetching}
          error={query.error}
          onRetry={() => void query.refetch()}
          empty={
            <EmptyState
              title="Mahasiswa tidak ditemukan"
              description="Ubah filter lalu tekan Cari."
            />
          }
        />
      </CardContent>
    </Card>
  )
}
