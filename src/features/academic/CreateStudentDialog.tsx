import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useCreateStudent, type StudentActivation } from '@/features/academic/api'
import { notifyActivationEmail } from '@/features/academic/activation'
import { TemporaryPasswordDialog } from '@/features/academic/components'
import { emptyStudentValues, studentBody, studentSchema } from '@/features/academic/schema'
import { StudentFields } from '@/features/academic/StudentFields'
import { FormDialog, FormDialogForm } from '@/shared/components/form-dialog'
import { applyServerErrors, useZodForm } from '@/shared/lib/form'
import { notify } from '@/shared/lib/notify'
import { Button } from '@/shared/ui/button'

type Created = { id: string; nim: string; activation: StudentActivation }

/**
 * Tambah mahasiswa + akun login (username = NIM, peran MAHASISWA). Bila email diisi, tautan
 * aktivasi dikirim; bila tidak, kata sandi sementara ditampilkan sekali setelah disimpan.
 */
export function CreateStudentDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const [created, setCreated] = useState<Created | null>(null)

  return (
    <>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        size="lg"
        title="Tambah mahasiswa"
        description="Akun login mahasiswa dibuat otomatis dengan username = NIM."
      >
        <CreateStudentForm
          onCreated={(c) => {
            onOpenChange(false)
            if (c.activation.method === 'EMAIL') {
              notifyActivationEmail(c.activation, 'Mahasiswa ditambahkan')
              navigate(`/mahasiswa/${c.id}`)
            } else {
              setCreated(c)
            }
          }}
        />
      </FormDialog>

      {created?.activation.temporaryPassword && (
        <TemporaryPasswordDialog
          open
          onOpenChange={(o) => !o && setCreated(null)}
          username={created.nim}
          password={created.activation.temporaryPassword}
          footer={
            <Button
              type="button"
              onClick={() => {
                const id = created.id
                setCreated(null)
                navigate(`/mahasiswa/${id}`)
              }}
            >
              Lihat data mahasiswa
            </Button>
          }
        />
      )}
    </>
  )
}

function CreateStudentForm({ onCreated }: { onCreated: (c: Created) => void }) {
  const create = useCreateStudent()
  const form = useZodForm(studentSchema, { defaultValues: emptyStudentValues() })

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      const res = await create.mutateAsync({ nim: v.nim, ...studentBody(v) })
      onCreated({ id: res.student.id, nim: res.student.nim, activation: res.activation })
    } catch (err) {
      if (!applyServerErrors(form, err)) notify.error(err)
    }
  })

  return (
    <FormDialogForm onSubmit={onSubmit} submitLabel="Tambah mahasiswa" pending={create.isPending}>
      <StudentFields form={form} mode="create" gridClassName="sm:grid-cols-2" />
    </FormDialogForm>
  )
}
