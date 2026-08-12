export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-surface-border px-6 py-14 text-center">
      {Icon && <Icon size={36} className="mb-3 text-zinc-600" />}
      <p className="text-base font-bold text-white">{title}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-zinc-500">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
