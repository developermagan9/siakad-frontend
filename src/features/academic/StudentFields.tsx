import type { UseFormReturn } from 'react-hook-form'
import type { z } from 'zod'
import { useLecturerOptions, useStudyPrograms, type StudentDetail } from '@/features/academic/api'
import {
  entryYearOptions,
  GENDER_OPTIONS,
  STUDENT_STATUS_OPTIONS,
  studyProgramOptions,
} from '@/features/academic/labels'
import { NIM_HINT, type studentSchema } from '@/features/academic/schema'
import { SelectField } from '@/shared/components/select-field'
import { TextareaField } from '@/shared/components/textarea-field'
import { TextField } from '@/shared/components/text-field'
import { cn } from '@/shared/lib/utils'
import { FieldSeparator } from '@/shared/ui/field'

type StudentForm = UseFormReturn<
  z.input<typeof studentSchema>,
  unknown,
  z.output<typeof studentSchema>
>

/**
 * Field data mahasiswa, dipakai dialog tambah dan halaman detail. NIM tidak dapat diubah setelah
 * dibuat (juga username login); status akademik hanya diubah setelah mahasiswa terdaftar.
 */
export function StudentFields({
  form,
  mode,
  currentAdvisor,
  disabled = false,
  gridClassName = '@xl/main:grid-cols-2',
}: {
  form: StudentForm
  mode: 'create' | 'edit'
  currentAdvisor?: StudentDetail['advisor']
  disabled?: boolean
  /** Kolom grid. Di dalam dialog (portal, di luar container `main`) pakai breakpoint layar. */
  gridClassName?: string
}) {
  const programs = useStudyPrograms()
  const lecturers = useLecturerOptions()
  const advisorOptions = (lecturers.data?.items ?? []).map(advisorOption)
  // Dosen wali saat ini tetap bisa dipilih walau sudah nonaktif (pilihan hanya memuat dosen aktif).
  if (currentAdvisor && !advisorOptions.some((o) => o.value === currentAdvisor.id)) {
    advisorOptions.unshift(advisorOption(currentAdvisor))
  }

  return (
    <>
      <div className={cn('grid gap-4', gridClassName)}>
        <TextField
          control={form.control}
          name="nim"
          label="NIM"
          description={mode === 'create' ? `${NIM_HINT} Juga menjadi username login.` : undefined}
          disabled={mode === 'edit' || disabled}
          autoComplete="off"
          autoFocus={mode === 'create'}
          className="font-mono uppercase"
          transform={(v) => v.toUpperCase().replace(/\s+/g, '')}
        />
        <TextField
          control={form.control}
          name="fullName"
          label="Nama lengkap"
          disabled={disabled}
          autoComplete="off"
        />
        <SelectField
          control={form.control}
          name="studyProgramId"
          label="Program studi"
          placeholder={programs.isPending ? 'Memuat…' : 'Pilih program studi'}
          options={studyProgramOptions(programs.data)}
          disabled={disabled}
        />
        <SelectField
          control={form.control}
          name="entryYear"
          label="Angkatan"
          options={entryYearOptions()}
          disabled={disabled}
        />
        <TextField
          control={form.control}
          name="email"
          label="Email (opsional)"
          type="email"
          description={
            mode === 'create'
              ? 'Bila diisi, tautan aktivasi akun dikirim ke email ini. Bila kosong, dibuatkan kata sandi sementara.'
              : 'Dipakai untuk aktivasi dan lupa kata sandi.'
          }
          disabled={disabled}
          autoComplete="off"
        />
        <SelectField
          control={form.control}
          name="advisorId"
          label="Dosen wali (opsional)"
          allLabel="Belum ditentukan"
          options={advisorOptions}
          disabled={disabled}
        />
        {mode === 'edit' && (
          <SelectField
            control={form.control}
            name="status"
            label="Status akademik"
            options={STUDENT_STATUS_OPTIONS}
            disabled={disabled}
          />
        )}
      </div>

      <FieldSeparator>Data pribadi (opsional)</FieldSeparator>

      <div className={cn('grid gap-4', gridClassName)}>
        <SelectField
          control={form.control}
          name="gender"
          label="Jenis kelamin"
          allLabel="Tidak diisi"
          options={GENDER_OPTIONS}
          disabled={disabled}
        />
        <TextField
          control={form.control}
          name="phone"
          label="Nomor HP"
          type="tel"
          inputMode="tel"
          disabled={disabled}
          autoComplete="off"
        />
        <TextField
          control={form.control}
          name="birthPlace"
          label="Tempat lahir"
          disabled={disabled}
          autoComplete="off"
        />
        <TextField
          control={form.control}
          name="birthDate"
          label="Tanggal lahir"
          type="date"
          disabled={disabled}
        />
      </div>
      <TextareaField
        control={form.control}
        name="address"
        label="Alamat"
        rows={2}
        maxLength={500}
        disabled={disabled}
      />
    </>
  )
}

function advisorOption(l: { id: string; fullName: string; nidn: string | null }) {
  return { value: l.id, label: l.nidn ? `${l.fullName} (${l.nidn})` : l.fullName }
}
