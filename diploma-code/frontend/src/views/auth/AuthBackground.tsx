export function AuthBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 via-transparent to-purple-500/10 dark:from-indigo-500/12 dark:to-purple-500/12" />
      <div className="absolute inset-0 bg-grid opacity-70" />

      <div className="absolute left-1/2 top-[-160px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-sky-500/30 to-fuchsia-500/25 blur-3xl" />
      <div className="absolute left-[-160px] top-[260px] h-[420px] w-[420px] rounded-full bg-gradient-to-tr from-indigo-500/25 to-purple-500/25 blur-3xl" />
      <div className="absolute right-[-200px] bottom-[-200px] h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-purple-500/25 to-sky-500/20 blur-3xl" />
    </div>
  )
}

