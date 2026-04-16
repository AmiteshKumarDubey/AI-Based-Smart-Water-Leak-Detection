export default function AlertToast({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <div className="alert-toast-container">
      {toasts.map(t => (
        <div key={t.toastId} className="alert-toast">
          <div className="alert-toast-icon">🚨</div>
          <div className="alert-toast-content">
            <div className="alert-toast-title">Leak Detected! — {t.zone}</div>
            <div className="alert-toast-body">{t.message}</div>
          </div>
          <button className="alert-toast-close" onClick={() => onDismiss(t.toastId)}>✕</button>
        </div>
      ))}
    </div>
  )
}
