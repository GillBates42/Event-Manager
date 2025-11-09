import { ColorModeToggle } from "@/components/ColorModeToggle.tsx";

export const BaseLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="p-4 bg-accent flex items-center">
        <a href="/" className="text-xl font-bold">
          FWE WS25/26
        </a>
        <div className="flex-1"></div>

        <div className="flex gap-4 items-center">
          <ColorModeToggle />
        </div>
      </header>
      <main className="flex-1 px-4 py-8 overflow-x-hidden flex flex-col mx-auto max-w-[90rem] w-full">
        {children}
      </main>
    </div>
  );
};
