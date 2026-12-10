import { Ellipsis, type LucideIcon } from 'lucide-react'
import { useConfirm, type ConfirmOptions } from '@/shared/components/confirm/confirm-context'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

export type RowAction = {
  label: string
  icon?: LucideIcon
  /** Boleh async; nilai kembalian diabaikan. */
  onSelect: () => unknown
  /** Merah + dipisah garis; biasanya juga diberi `confirm`. */
  destructive?: boolean
  confirm?: ConfirmOptions
  disabled?: boolean
  hidden?: boolean
}

/**
 * Menu "⋯" untuk aksi per baris tabel (ubah, hapus, dll.).
 *
 *   <RowActions label={row.name} actions={[
 *     { label: 'Ubah', icon: Pencil, onSelect: () => edit(row) },
 *     { label: 'Hapus', icon: Trash2, destructive: true,
 *       confirm: { title: `Hapus ${row.name}?`, destructive: true }, onSelect: () => remove(row.id) },
 *   ]} />
 */
export function RowActions({ actions, label }: { actions: RowAction[]; label: string }) {
  const confirm = useConfirm()
  const visible = actions.filter((a) => !a.hidden)
  const normal = visible.filter((a) => !a.destructive)
  const destructive = visible.filter((a) => a.destructive)

  async function handle(action: RowAction) {
    if (action.confirm && !(await confirm(action.confirm))) return
    await action.onSelect()
  }

  const item = (action: RowAction) => {
    const Icon = action.icon
    return (
      <DropdownMenuItem
        key={action.label}
        disabled={action.disabled}
        variant={action.destructive ? 'destructive' : 'default'}
        onSelect={() => void handle(action)}
      >
        {Icon && <Icon />}
        {action.label}
      </DropdownMenuItem>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Aksi untuk ${label}`}>
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {normal.map(item)}
        {normal.length > 0 && destructive.length > 0 && <DropdownMenuSeparator />}
        {destructive.map(item)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
