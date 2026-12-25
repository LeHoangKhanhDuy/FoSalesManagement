import { Modal } from '@/components/ui/Modal'
import { ChangePasswordForm, PasswordVisibility } from '@/modules/profile/components/ChangePasswordCard'
import { useChangePassword } from '@/modules/profile/hooks/useChangePassword'

export function PlatformPasswordDialog({ onClose }: { onClose: () => void }) {
  const form = useChangePassword(onClose)

  return (
    <Modal
      open
      title="Đổi mật khẩu"
      description="Sau khi đổi mật khẩu, các thiết bị khác sẽ bị đăng xuất."
      onClose={() => { if (!form.saving) onClose() }}
      hideClose={form.saving}
    >
      <div className="mb-3 flex justify-end">
        <PasswordVisibility form={form} />
      </div>
      <ChangePasswordForm form={form} />
    </Modal>
  )
}
