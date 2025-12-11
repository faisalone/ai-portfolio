import Link from "next/link"
import { Button } from "@/components/ui/button"
import prisma from "@/lib/prisma"
import { auth } from "@/auth"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { PlusCircle } from "lucide-react"

async function getProjects(userId: string) {
    return await prisma.project.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
    })
}

export default async function DashboardPage() {
    const session = await auth()
    if (!session?.user?.email) return null

    // We need the user ID. In the auth config, we return the user object, but let's be safe.
    // We might need to extend the session type or fetch user by email if id is missing in session callback.
    // For now assuming session.user.id is populated (standard in NextAuth v5 with adapter).

    const projects = await getProjects(session.user.id!) // Asserting ID exists for now

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">My Projects</h2>
                <Button asChild>
                    <Link href="/dashboard/projects/new">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Project
                    </Link>
                </Button>
            </div>

            {projects.length === 0 ? (
                <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                        <PlusCircle className="h-6 w-6 text-foreground" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">No projects yet</h3>
                    <p className="mb-4 mt-2 text-sm text-muted-foreground">
                        Upload your first project to get started with AI analysis.
                    </p>
                    <Button asChild>
                        <Link href="/dashboard/projects/new">Add Project</Link>
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project: any) => (
                        <Card key={project.id} className="overflow-hidden">
                            {/* 
                  In a real app, we'd have an image thumbnail here. 
                  project.images[0] 
               */}
                            <div className="aspect-video w-full bg-secondary/50 flex items-center justify-center text-muted-foreground">
                                {project.images?.[0] ? (
                                    <img src={project.images[0]} alt={project.title} className="object-cover w-full h-full" />
                                ) : (
                                    "No Image"
                                )}
                            </div>
                            <CardHeader>
                                <CardTitle className="line-clamp-1">{project.title}</CardTitle>
                                <CardDescription className="line-clamp-2">{project.description}</CardDescription>
                            </CardHeader>
                            <CardFooter className="flex justify-between">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={`/dashboard/projects/${project.id}`}>Edit</Link>
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href={`/dashboard/projects/${project.id}/preview`}>Preview</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
