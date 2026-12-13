function SkeletonBlock({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-muted ${className}`} />
}

export function PageSkeleton({
  variant,
}: {
  variant: "children" | "child-detail" | "parent"
}) {
  if (variant === "children") {
    return (
      <main
        aria-label="Chargement des enfants"
        className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="space-y-2">
          <SkeletonBlock className="h-9 w-48 bg-primary/25" />
          <SkeletonBlock className="h-5 w-72 bg-secondary/25" />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SkeletonBlock className="h-10 w-full sm:max-w-sm" />
          <div className="flex gap-2">
            <SkeletonBlock className="h-9 w-16 bg-primary/25" />
            <SkeletonBlock className="h-9 w-20 bg-secondary/25" />
            <SkeletonBlock className="h-9 w-20 bg-accent/60" />
            <SkeletonBlock className="h-9 w-20 bg-primary/25" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 rounded-xl border bg-card p-4">
              <SkeletonBlock
                className={`size-14 shrink-0 rounded-full ${
                  index % 3 === 0
                    ? "bg-primary/25"
                    : index % 3 === 1
                      ? "bg-secondary/25"
                      : "bg-accent/60"
                }`}
              />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-5 w-3/4 bg-primary/25" />
                <SkeletonBlock className="h-5 w-16 bg-accent/60" />
              </div>
            </div>
          ))}
        </div>
      </main>
    )
  }

  if (variant === "child-detail") {
    return (
      <main
        aria-label="Chargement de la fiche enfant"
        className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10"
      >
        <SkeletonBlock className="h-9 w-40 bg-secondary/25" />
        <section className="flex flex-col items-start gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:p-7">
          <SkeletonBlock className="size-24 rounded-full bg-primary/25" />
          <div className="space-y-3">
            <SkeletonBlock className="h-5 w-24 bg-secondary/25" />
            <SkeletonBlock className="h-9 w-56 bg-primary/25" />
          </div>
        </section>
        <section className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <article key={index} className="space-y-4 rounded-xl border bg-card p-5">
              <SkeletonBlock
                className={`h-6 w-40 ${
                  index % 3 === 0
                    ? "bg-primary/25"
                    : index % 3 === 1
                      ? "bg-secondary/25"
                      : "bg-accent/60"
                }`}
              />
              <SkeletonBlock className="h-5 w-full" />
              <SkeletonBlock className="h-5 w-2/3" />
            </article>
          ))}
        </section>
      </main>
    )
  }

  return (
    <main
      aria-label="Chargement de l’espace parents"
      className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10"
    >
      <div className="space-y-2">
        <SkeletonBlock className="h-9 w-56 bg-primary/25" />
        <SkeletonBlock className="h-5 w-72 bg-secondary/25" />
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <article key={index} className="space-y-4 rounded-2xl border bg-card p-5">
            <SkeletonBlock
              className={`size-16 rounded-full ${
                index === 0 ? "bg-primary/25" : index === 1 ? "bg-secondary/25" : "bg-accent/60"
              }`}
            />
            <SkeletonBlock className="h-6 w-2/3 bg-primary/25" />
            <SkeletonBlock className="h-16 w-full" />
          </article>
        ))}
      </section>
    </main>
  )
}
