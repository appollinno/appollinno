import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-7xl flex-col items-start justify-center px-5 pt-28 md:px-8">
      <h1 className="font-display text-5xl leading-none tracking-tight-display md:text-8xl">
        Page not found
      </h1>
      <p className="mt-6 max-w-md text-lg text-foreground-muted">
        That page has moved or never existed. The coffee is still where you
        left it.
      </p>
      <Button href="/shop" size="lg" className="mt-10">
        Shop Coffee
      </Button>
    </div>
  );
}
