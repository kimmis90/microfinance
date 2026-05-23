export default function LoadingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-24 text-white">
      <div className="animate-pulse rounded-[2rem] bg-white/5 p-10 shadow-glass backdrop-blur">
        <div className="h-6 w-48 rounded-full bg-slate-700" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-72 rounded-full bg-slate-700" />
          <div className="h-4 w-56 rounded-full bg-slate-700" />
          <div className="h-4 w-64 rounded-full bg-slate-700" />
        </div>
      </div>
    </div>
  );
}
