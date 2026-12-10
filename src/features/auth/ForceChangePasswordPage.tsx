import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/app/auth/useAuth'
import { AuthCardLayout } from '@/features/auth/components/AuthCardLayout'
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm'
import { notify } from '@/shared/lib/notify'
import { Button } from '@/shared/ui/button'

/** Wajib mengganti kata sandi sementara (akun baru atau setelah di-reset admin). */
export function ForceChangePasswordPage() {
  const { user, refreshUser, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <AuthCardLayout
      title="Ganti kata sandi sementara"
      description={
        <>
          Halo <strong className="text-foreground">{user?.fullName}</strong>, akun Anda memakai kata
          sandi sementara. Buat kata sandi baru untuk melanjutkan.
        </>
      }
      footer={
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            await logout()
            navigate('/login', { replace: true })
          }}
        >
          <LogOut />
          Keluar
        </Button>
      }
    >
      <ChangePasswordForm
        username={user?.username ?? ''}
        currentLabel="Kata sandi sementara"
        submitLabel="Simpan dan lanjutkan"
        onSuccess={async () => {
          await refreshUser()
          notify.success('Kata sandi berhasil diganti')
          navigate('/', { replace: true })
        }}
      />
    </AuthCardLayout>
  )
}
