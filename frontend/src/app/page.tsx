import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-start justify-center gap-6 px-6 py-16">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Mail AI
        </p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Frontend is ready
        </h1>
        <p className="max-w-xl text-base text-muted-foreground">
          Next.js + TypeScript + shadcn/ui scaffolded. Start building your
          product UI here.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button>Get started</Button>
        <Button variant="outline">Docs</Button>
      </div>
    </main>
  );
}
