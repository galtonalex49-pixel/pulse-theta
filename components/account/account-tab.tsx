'use client'

import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Check,
  LoaderCircle,
  Send,
  Type,
  ChevronRight,
  CircleHelp,
  CreditCard,
  Eye,
  FileText,
  Heart,
  Mail,
  MapPin,
  MessageSquareText,
  Navigation,
  ShieldCheck,
  UserPen,
} from 'lucide-react'
import { useApp } from '@/lib/store'
import { useTranslation } from '@/lib/use-translation'
import { TRANSFER_TEMPLATE_OPTIONS } from '@/lib/transfer-templates'
import type { TransferTemplate } from '@/lib/types'
import { AdminDashboard } from './admin-dashboard'
import { TransferTemplatePreview } from './transfer-template-preview'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-6 text-base font-extrabold leading-5">{children}</h2>
}

function Row({
  icon,
  label,
  onClick,
  href,
}: {
  icon: React.ReactNode
  label: string
  onClick?: () => void
  href?: string
}) {
  const content = (
    <>
      <span className="flex w-7 shrink-0 justify-center text-[#d4d4dc]" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-white">{label}</span>
      <ChevronRight size={19} className="shrink-0 text-[#9e9ea8]" aria-hidden="true" />
    </>
  )
  const cls =
    'flex min-h-[48px] w-full items-center gap-3 border-b border-[#26262c] bg-transparent px-3 text-left last:border-b-0'
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  )
}

function ToggleRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: React.ReactNode
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex min-h-[52px] items-center gap-3 border-b border-[#26262c] px-3 last:border-b-0">
      <span className="flex w-7 shrink-0 justify-center text-[#d4d4dc]" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-white">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-[30px] w-[52px] shrink-0 rounded-full transition-colors ${
          checked ? 'bg-tm-blue' : 'bg-[#52525b]'
        }`}
      >
        <span
          className={`absolute top-[3px] size-6 rounded-full bg-white shadow transition-[left] duration-150 ease-out ${
            checked ? 'left-[25px]' : 'left-[3px]'
          }`}
        />
      </button>
    </div>
  )
}

export function AccountTab() {
  const { accountPage, setAccountPage, setTab, goBack, setLocationSheetOpen, defaultTransferTemplate, setDefaultTransferTemplate } =
    useApp()
  const { t } = useTranslation()
  const [locationContent, setLocationContent] = useState(false)
  const [poppinsFont, setPoppinsFont] = useState(false)

  useEffect(() => {
    setPoppinsFont(document.documentElement.dataset.fontFamily === 'poppins')
  }, [])

  function switchFontFamily(enabled: boolean) {
    const nextFontFamily = enabled ? 'poppins' : 'averta'
    setPoppinsFont(enabled)
    document.documentElement.dataset.fontFamily = enabled ? 'poppins' : ''
    try {
      localStorage.setItem('ticketmaster-font-family', nextFontFamily)
    } catch {
      // Keep the current page preference if device storage is unavailable.
    }
    window.location.assign('/')
  }
  const [securityOpen, setSecurityOpen] = useState(false)
  const [previewTemplate, setPreviewTemplate] = useState<TransferTemplate | null>(null)
  const [sendingTemplate, setSendingTemplate] = useState<TransferTemplate | null>(null)
  const [testSendResults, setTestSendResults] = useState<Partial<Record<TransferTemplate, { status: 'success' | 'error'; message: string }>>>({})

  async function sendTestEmail(template: TransferTemplate) {
    if (sendingTemplate) return
    setSendingTemplate(template)
    setTestSendResults((current) => ({ ...current, [template]: undefined }))

    try {
      const response = await fetch('/api/email-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template }),
      })
      const result = await response.json().catch(() => null) as { error?: string } | null
      if (!response.ok) throw new Error(result?.error || 'The test email could not be sent.')
      setTestSendResults((current) => ({ ...current, [template]: { status: 'success', message: 'Test email sent to the configured inbox.' } }))
    } catch (error) {
      setTestSendResults((current) => ({ ...current, [template]: { status: 'error', message: error instanceof Error ? error.message : 'The test email could not be sent.' } }))
    } finally {
      setSendingTemplate(null)
    }
  }

  if (accountPage === 'edit') return <AdminDashboard onBack={goBack} />

  return (
    <div className="compact-screen mx-auto h-full w-full max-w-[430px] overflow-x-hidden overflow-y-auto px-4 pb-20 pt-[max(env(safe-area-inset-top),12px)]">
      <header className="mb-6">
        <button
          type="button"
          onClick={() => setAccountPage('edit')}
          aria-label="Sign in or manage account details"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-tm-blue text-base font-extrabold text-white"
        >
          Sign In <ArrowRight size={20} aria-hidden="true" />
        </button>
      </header>

      <SectionTitle>{t('personalization')}</SectionTitle>
      <div className="overflow-hidden rounded-[10px] border border-[#26262c] bg-[#1a1a1e]">
        <Row icon={<Mail size={20} strokeWidth={1.6} />} label="My Inbox" onClick={() => setAccountPage('edit')} />
        <Row icon={<Heart size={20} strokeWidth={1.6} />} label={t('favorites')} onClick={() => setTab('watchlist')} />
        <Row
          icon={<MapPin size={20} strokeWidth={1.5} />}
          label={t('location')}
          onClick={() => {
            setTab('home')
            setLocationSheetOpen(true)
          }}
        />
      </div>

      <SectionTitle>{t('permissions')}</SectionTitle>
      <div className="overflow-hidden rounded-[10px] border border-[#26262c] bg-[#1a1a1e]">
        <ToggleRow
          icon={<Navigation size={20} className="fill-current" />}
          label={t('locationContent')}
          checked={locationContent}
          onChange={setLocationContent}
        />
        <ToggleRow
          icon={<Type size={20} strokeWidth={1.6} />}
          label="Poppins font"
          checked={poppinsFont}
          onChange={switchFontFamily}
        />
      </div>

      <SectionTitle>{t('accountSection')}</SectionTitle>
      <div className="overflow-hidden rounded-[10px] border border-[#26262c] bg-[#1a1a1e]">
        <Row
          icon={<UserPen size={20} strokeWidth={1.5} />}
          label={t('editDetails')}
          onClick={() => setAccountPage('edit')}
        />
        <Row
          icon={<ShieldCheck size={20} strokeWidth={1.5} />}
          label={t('security')}
          onClick={() => setSecurityOpen((open) => !open)}
        />
        {securityOpen && (
          <fieldset className="border-b border-[#26262c] px-3 py-4">
            <legend className="mb-3 text-sm font-semibold text-white">Transfer email template</legend>
            <p className="mb-3 text-xs leading-5 text-[#9e9ea8]">
              Previews use sample event details. Select a template to use it as the default for new transfers.
            </p>
            <div className="grid gap-4">
              {TRANSFER_TEMPLATE_OPTIONS.map((option) => (
                <div
                  key={option.id}
                  className="overflow-hidden rounded-md border border-[#2f2f36] has-[:checked]:border-tm-blue"
                >
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 px-3 text-sm text-white">
                    <input
                      type="radio"
                      name="default-transfer-template"
                      value={option.id}
                      checked={defaultTransferTemplate === option.id}
                      onChange={() => setDefaultTransferTemplate(option.id)}
                      className="size-4 accent-tm-blue"
                    />
                    {option.label}
                  </label>
                  <div className="flex min-h-[44px] items-center justify-between gap-3 border-t border-[#2f2f36] px-3">
                    <span className="text-xs text-[#9e9ea8]">Sample event details</span>
                    <button
                      type="button"
                      aria-expanded={previewTemplate === option.id}
                      aria-controls={`${option.id}-transfer-preview`}
                      onClick={() => setPreviewTemplate((current) => (current === option.id ? null : option.id))}
                      className="min-h-[44px] text-sm font-semibold text-tm-blue"
                    >
                      {previewTemplate === option.id ? 'Hide preview' : 'Show preview'}
                    </button>
                  </div>
                  <div className="border-t border-[#2f2f36] px-3 py-3">
                    <button
                      type="button"
                      onClick={() => sendTestEmail(option.id)}
                      disabled={sendingTemplate !== null}
                      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-tm-blue px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sendingTemplate === option.id ? (
                        <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                      ) : testSendResults[option.id]?.status === 'success' ? (
                        <Check size={16} aria-hidden="true" />
                      ) : (
                        <Send size={16} aria-hidden="true" />
                      )}
                      {sendingTemplate === option.id ? 'Sending…' : testSendResults[option.id]?.status === 'success' ? 'Send another test' : 'Send live test email'}
                    </button>
                    <p
                      aria-live="polite"
                      className={`mt-2 min-h-4 text-xs leading-5 ${testSendResults[option.id]?.status === 'error' ? 'text-red-300' : 'text-[#9e9ea8]'}`}
                    >
                      {testSendResults[option.id]?.message ?? 'Sends only to the configured test inbox.'}
                    </p>
                  </div>
                  {previewTemplate === option.id && (
                    <div id={`${option.id}-transfer-preview`}>
                      <TransferTemplatePreview template={option.id} label={option.label} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
        )}
        <Row icon={<CreditCard size={20} strokeWidth={1.5} />} label={t('savedPaymentMethods')} />
      </div>

      <SectionTitle>{t('helpGuidance')}</SectionTitle>
      <div className="overflow-hidden rounded-[10px] border border-[#26262c] bg-[#1a1a1e]">
        <Row
          icon={<CircleHelp size={20} strokeWidth={1.5} />}
          label={t('needHelp')}
          href="https://help.ticketmaster.com"
        />
        <Row icon={<MessageSquareText size={20} strokeWidth={1.5} />} label={t('feedback')} />
        <Row icon={<Eye size={20} strokeWidth={1.5} />} label={t('privacy')} />
        <Row icon={<FileText size={20} strokeWidth={1.5} />} label={t('legal')} />
      </div>
    </div>
  )
}
