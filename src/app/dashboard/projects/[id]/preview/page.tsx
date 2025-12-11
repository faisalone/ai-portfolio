import prisma from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { auth } from "@/auth"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import ReactMarkdown from 'react-markdown'
import { ArrowLeft, ExternalLink } from "lucide-react"
import { ShareButton } from "@/components/share-button"

interface Props {
    params: {
        id: string
    }
}

export default async function ProjectPreviewPage({ params }: Props) {
    const session = await auth()
    if (!session?.user?.id) redirect("/login")

    const { id } = await params;

    const project = await prisma.project.findFirst({
        where: {
            id: id,
            userId: session.user.id
        },
        include: { user: true }
    })

    if (!project) {
        notFound()
    }

    const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/p/${project.userId}`

    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            <header className="border-b border-border bg-background/95 backdrop-blur sticky top-0 z-50">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
                            <Link href="/dashboard">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Dashboard
                            </Link>
                        </Button>
                        <span className="text-sm text-muted-foreground border-l border-border pl-4">
                            Preview Mode
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <ShareButton url={publicUrl} />
                        <Button size="sm" asChild>
                            <Link href={`/dashboard/projects/${project.id}`}>Edit Project</Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12 max-w-5xl">
                <div className="space-y-8">
                    {/* Header */}
                    <div className="space-y-4">
                        <div className="flex items-start justify-between">
                            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">{project.title}</h1>
                            {project.category && (
                                <Badge variant="outline" className="text-base px-3 py-1">
                                    {project.category}
                                </Badge>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {project.tags.map((tag: string) => (
                                <Badge key={tag} variant="secondary">
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
                        <div className="space-y-8">
                            {/* Project Image */}
                            <div className="aspect-video w-full rounded-xl bg-muted border border-border flex items-center justify-center relative overflow-hidden shadow-sm">
                                {project.images?.[0] ? (
                                    <img src={project.images[0]} alt={project.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-muted-foreground font-mono">No Image Uploaded</div>
                                )}
                            </div>

                            {/* AI Content / Description */}
                            <article className="prose prose-slate dark:prose-invert max-w-none">
                                {project.content ? (
                                    <ReactMarkdown>{project.content}</ReactMarkdown>
                                ) : (
                                    <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">{project.description}</p>
                                )}
                            </article>
                        </div>

                        <div className="space-y-6">
                            <div className="rounded-xl border border-border bg-card p-6 space-y-4 shadow-sm">
                                <h3 className="font-semibold text-lg">Project Details</h3>
                                <p className="text-sm text-muted-foreground">
                                    This is how your project details will appear to public visitors.
                                    Make sure the AI generated case study is accurate.
                                </p>
                                <div className="pt-4 border-t border-border">
                                    <h4 className="text-sm font-medium mb-2">Original Prompt</h4>
                                    <p className="text-xs text-muted-foreground italic">
                                        "{project.description.substring(0, 150)}..."
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

