// Tremor Toaster [v0.0.0]

"use client"

import { useToast } from "../components/useToast"

import { Toast, ToastProvider, ToastViewport } from "./Toast"

interface ToasterProps {
  /** Textos ya traducidos por la app; `viewportLabel` admite `{hotkey}`, como Radix. */
  closeLabel?: string
  notificationLabel?: string
  viewportLabel?: string
}

const Toaster = ({
  closeLabel = "Close",
  notificationLabel = "Notification",
  viewportLabel = "Notifications ({hotkey})",
}: ToasterProps) => {
  const { toasts } = useToast()

  return (
    <ToastProvider swipeDirection="right" label={notificationLabel}>
      {toasts.map(({ id, ...props }) => {
        return <Toast key={id} closeLabel={closeLabel} {...props} />
      })}
      <ToastViewport label={viewportLabel} />
    </ToastProvider>
  )
}

export { Toaster }