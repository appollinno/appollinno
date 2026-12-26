import Image from "next/image";
import { img } from "@/lib/data/images";

const photo = img("barista", 4, "A barista preparing espresso behind a warmly lit bar");

export function AuthShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden md:block">
        <Image src={photo.url} alt={photo.alt} fill loading="eager" sizes="50vw" className="object-cover" />
        {/* The transparent navbar's wordmark and links cross this photo. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-background via-background/90 to-transparent"
        />
      </div>
      <div className="flex flex-col justify-center px-5 pb-20 pt-32 md:px-16">
        <div className="w-full max-w-md">
          <h1 className="font-display text-5xl leading-none tracking-tight-display md:text-6xl">
            {title}
          </h1>
          <p className="mt-4 text-foreground-muted">{intro}</p>
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
