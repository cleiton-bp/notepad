import * as Dialog from "@radix-ui/react-dialog"
import { Check, Copy, Heart, X } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { useState } from "react"
import { toast } from "sonner"
import { useLanguage } from "../i18n/language-context"
import { PIX_KEY, PIX_PAYLOAD } from "../lib/pix"

// Copia para a área de transferência, com fallback para contextos sem HTTPS.
async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text)
  }

  return new Promise<void>((resolve, reject) => {
    const ta = document.createElement("textarea")
    ta.value = text
    ta.style.position = "fixed"
    ta.style.top = "-9999px"
    ta.style.opacity = "0"
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    try {
      document.execCommand("copy") ? resolve() : reject(new Error("copy-failed"))
    } catch (err) {
      reject(err)
    } finally {
      ta.remove()
    }
  })
}

interface CopyFieldProps {
  label: string
  value: string
  display?: string
  multiline?: boolean
}

function CopyField({ label, value, display, multiline }: CopyFieldProps) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await copyText(value)
      setCopied(true)
      toast.success(t("support.copiedToast"))
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error(t("support.copyError"))
    }
  }

  return (
    <div>
      <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <div className="flex items-stretch gap-2">
        <div
          className={`min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-100 p-3 font-mono text-sm text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 ${
            multiline
              ? "max-h-24 overflow-auto break-all leading-relaxed"
              : "overflow-hidden text-ellipsis whitespace-nowrap"
          }`}
        >
          {display ?? value}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-3 text-sm font-bold transition-colors ${
            copied
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-slate-200 text-slate-700 hover:border-lime-500 hover:text-lime-600 dark:border-slate-600 dark:text-slate-200 dark:hover:text-lime-400"
          }`}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? t("support.copied") : t("support.copy")}
        </button>
      </div>
    </div>
  )
}

export function SupportModal() {
  const { t } = useLanguage()

  return (
    <Dialog.Root>
      <Dialog.Trigger
        title={t("support.open")}
        aria-label={t("support.open")}
        className="group flex items-center gap-2 rounded-md bg-lime-100 px-3 py-2 text-sm font-semibold text-lime-700 transition-all hover:bg-lime-200 active:scale-95 dark:bg-lime-500/15 dark:text-lime-400 dark:hover:bg-lime-500/25"
      >
        <Heart className="size-4 fill-current transition-transform duration-200 group-hover:scale-125" />
        <span className="hidden sm:inline">{t("support.button")}</span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=closed]:animate-overlayHide data-[state=open]:animate-overlayShow" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-lg bg-white p-6 shadow-xl outline-none data-[state=closed]:animate-dialogHide data-[state=open]:animate-dialogShow dark:bg-slate-800">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-lg font-extrabold tracking-tight">
                {t("support.title")}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {t("support.subtitle")}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={t("support.close")}
              className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-red-400 hover:text-red-500 dark:border-slate-600 dark:text-slate-400"
            >
              <X className="size-[18px]" />
            </Dialog.Close>
          </div>

          {/* QR Code — fundo branco fixo para leitura em ambos os temas */}
          <div className="mx-auto mb-5 grid w-max place-items-center rounded-md border border-slate-200 bg-white p-4 dark:border-slate-600">
            <QRCodeSVG value={PIX_PAYLOAD} size={200} level="M" />
          </div>

          <div className="space-y-4">
            <CopyField
              label={t("support.copyPaste")}
              value={PIX_PAYLOAD}
              multiline
            />
            <CopyField label={t("support.key")} value={PIX_KEY} />
          </div>

          <p className="mt-4 text-center text-xs text-slate-400 dark:text-slate-500">
            {t("support.hint")}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
