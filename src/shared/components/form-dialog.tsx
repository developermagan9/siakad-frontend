import { useId, type FormEventHandler, type ReactNode } from 'react'
import { LoadingButton } from '@/shared/components/loading-button'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { FieldGroup } from '@/shared/ui/field'

/**
 * Dialog berisi form (tambah/ubah data). Isi dialog di-mount ulang setiap dibuka, jadi taruh
 * `useZodForm` di komponen anak agar form selalu mulai bersih:
 *
 *   <FormDialog open={open} onOpenChange={setOpen} title="Tambah peran" description="…">
 *     <RoleForm onDone={() => setOpen(false)} />
 *   </FormDialog>
 *
 *   function RoleForm({ onDone }) {
 *     const form = useZodForm(schema, …)
 *     return (
 *       <FormDialogForm onSubmit={form.handleSubmit(save)} submitLabel="Simpan" pending={m.isPending}>
 *         <TextField control={form.control} name="name" label="Nama" />
 *       </FormDialogForm>
 *     )
 *   }
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'max-h-[90svh] overflow-y-auto',
          size === 'sm' && 'sm:max-w-md',
          size === 'md' && 'sm:max-w-lg',
          size === 'lg' && 'sm:max-w-xl',
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

/** Form + tombol Batal/Simpan di dalam FormDialog. Tombol Batal menutup dialog. */
export function FormDialogForm({
  onSubmit,
  submitLabel = 'Simpan',
  pendingLabel = 'Menyimpan…',
  cancelLabel = 'Batal',
  pending = false,
  destructive = false,
  children,
}: {
  onSubmit: FormEventHandler<HTMLFormElement>
  submitLabel?: ReactNode
  pendingLabel?: string
  cancelLabel?: ReactNode
  pending?: boolean
  destructive?: boolean
  children: ReactNode
}) {
  const formId = useId()
  return (
    <>
      <form id={formId} noValidate onSubmit={onSubmit}>
        <FieldGroup>{children}</FieldGroup>
      </form>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            {cancelLabel}
          </Button>
        </DialogClose>
        <LoadingButton
          type="submit"
          form={formId}
          variant={destructive ? 'destructive' : 'default'}
          loading={pending}
          loadingText={pendingLabel}
        >
          {submitLabel}
        </LoadingButton>
      </DialogFooter>
    </>
  )
}
