import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/actions";
import { SiteHeader } from "@/components/layout/site-header";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): Promise<React.ReactElement> {
  // Server-side auth guard — belt-and-suspenders alongside proxy.ts.
  // proxy.ts handles the redirect at the network edge (fast).
  // This layout guard handles it at the RSC level (thorough).
  const user = await getCurrentUser();

  // redirect() is typed as `never` in Next.js 16, so TS correctly narrows
  // `user` to `User` (non-null) after this branch. If for any reason the
  // type isn't narrowed in your IDE, the notFound() below acts as the backstop.
  if (!user) redirect("/login");

  // TypeScript narrowing safety — unreachable in practice but keeps the
  // return type honest without a non-null assertion operator (!).
  if (!user) notFound();

  return (
    <div className="relative flex min-h-screen flex-col">
      <SiteHeader user={user} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
