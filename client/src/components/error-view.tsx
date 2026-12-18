import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

type Props = {
  code: string;
  title: string;
  message: string;
  actions?: React.ReactNode;
};

export function ErrorView({ code, title, message, actions }: Props) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-6xl font-bold text-green-600">{code}</p>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="max-w-md text-muted-foreground">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {actions ?? (
          <Link href="/" className={buttonVariants()}>
            Back to Home
          </Link>
        )}
      </div>
    </main>
  );
}