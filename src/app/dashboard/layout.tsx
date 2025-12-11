import { auth } from "@/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="text-xl font-bold">
            Portfolio.AI
          </Link>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/dashboard">Projects</Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href={`/p/${session.user.id}`} target="_blank">View Portfolio</Link>
            </Button>
            <div className="flex items-center gap-2 ml-4">
               <span className="text-sm text-muted-foreground">
                  {session.user.name ?? session.user.email}
               </span>
               {/* SignOut button would typically go here, can add client component for it */}
            </div>
          </nav>
        </div>
      </header>
      <main className="container mx-auto py-6 px-4">
        {children}
      </main>
    </div>
  )
}
