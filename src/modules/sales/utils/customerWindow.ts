import { toast } from 'sonner'
import { PATHS } from '@/routes/paths'

interface Display extends Screen {
  availLeft: number
  availTop: number
}

interface DisplayWindow extends Window {
  getScreenDetails?: () => Promise<{ currentScreen: Display; screens: Display[] }>
}

export const terminalId = crypto.randomUUID()
const url = PATHS.customerDisplay + '#' + terminalId
let customerWindow: Window | null = null

async function positionOnSecondScreen(pos: DisplayWindow, customer: Window) {
  try {
    if (!pos.getScreenDetails) throw new Error()
    const { currentScreen, screens } = await pos.getScreenDetails()
    const target = screens.find((screen) => screen !== currentScreen)
    if (customer.closed || !target) return
    customer.moveTo(target.availLeft, target.availTop)
    customer.resizeTo(target.availWidth, target.availHeight)
    pos.focus()
  } catch {
    toast.info('Hãy kéo cửa sổ khách hàng sang màn hình phụ hoặc cấp quyền quản lý màn hình.')
  }
}

export function openCustomerDisplay() {
  const extended = (window.screen as Screen & { isExtended?: boolean }).isExtended
  if (customerWindow && !customerWindow.closed) {
    try {
      if (customerWindow.location.pathname + customerWindow.location.hash === url) {
        if (!extended) customerWindow.focus()
        return
      }
    } catch {
      customerWindow = null
    }
  }

  const features = extended ? 'popup,width=800,height=600' : undefined
  customerWindow = window.open(url, '_blank', features)
  if (!customerWindow) {
    toast.warning('Trình duyệt đã chặn cửa sổ. Hãy cho phép cửa sổ bật lên rồi bấm “Màn hình khách”.')
    return
  }
  if (extended) void positionOnSecondScreen(window, customerWindow)
}
