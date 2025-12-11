import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import ReactMarkdown from 'react-markdown' // We might need to install this or render as plain text for now

// We'll install react-markdown later if needed, for now just render text
// Actually, let's just render the summary and description nicely.

interface Props {
    params: {
        userId: string
    }
}

async function getPortfolioData(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            projects: {
                orderBy: { createdAt: 'desc' }
            },
            settings: true
        }
    })
    return user
}

export default async function PortfolioPage({ params }: Props) {
    // Await params in Next.js 15+
    const { userId } = await params;

    const user = await getPortfolioData(userId)

    if (!user) {
        notFound()
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-purple-500/30">
            {/* Hero Section */}
            <section className="relative overflow-hidden py-24 sm:py-32">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/40 via-slate-950 to-slate-950 -z-10" />
                <div className="container mx-auto px-6 text-center">
                    <div className="inline-block rounded-full bg-purple-500/10 px-3 py-1 text-sm text-purple-400 mb-6 border border-purple-500/20">
                        Portfolio
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                        {user.name}
                    </h1>
                    <p className="mt-6 text-lg leading-8 text-slate-400 max-w-2xl mx-auto">
                        {user.settings?.bio || "A showcase of technical excellence and creative problem solving."}
                    </p>
                    <div className="mt-10 flex items-center justify-center gap-x-6">
                        <Button className="rounded-full bg-white text-slate-950 hover:bg-slate-200" asChild>
                            <Link href={`mailto:${user.email}`}>Contact Me</Link>
                        </Button>
                        {user.settings?.socialLinks && (
                            <div className="flex gap-4">
                                {/* Render social links here */}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Projects Section */}
            <section className="py-24 container mx-auto px-6">
                <h2 className="text-3xl font-bold mb-12 text-center">Featured Projects</h2>
                <div className="grid gap-12 lg:gap-16">
                    {user.projects.map((project: any, index: number) => (
                        <div key={project.id} className={`flex flex-col gap-8 lg:flex-row ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''} items-center`}>
                            {/* Project Image Area (Mock) */}
                            <div className="w-full lg:w-1/2">
                                <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl shadow-purple-900/10 group">
                                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {project.images?.[0] ? (
                                        <img src={project.images[0]} alt={project.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-700 font-mono text-sm">
                                            &lt;Project_Image /&gt;
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Project Content */}
                            <div className="w-full lg:w-1/2 space-y-6">
                                <h3 className="text-2xl font-bold">{project.title}</h3>
                                <div className="flex flex-wrap gap-2">
                                    {project.tags.map((tag: string) => (
                                        <Badge key={tag} variant="secondary" className="bg-slate-800 text-slate-300 hover:bg-slate-700">
                                            {tag}
                                        </Badge>
                                    ))}
                                </div>
                                <p className="text-slate-400 leading-relaxed text-lg">
                                    {project.description}
                                </p>

                                {project.content && (
                                    <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-800/50">
                                        <p className="text-sm font-semibold text-purple-400 mb-2">AI Analysis Summary</p>
                                        <div className="text-slate-400 text-sm prose prose-invert max-w-none">
                                            <ReactMarkdown>
                                                {project.content.split('\n').slice(0, 5).join('\n') + "..."}
                                            </ReactMarkdown>
                                        </div>
                                    </div>
                                )}

                                <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white" asChild>
                                    {/* In a real app this might link to a detailed case study page */}
                                    <Link href="#" className="pointer-events-none">View Case Study (Coming Soon)</Link>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="py-12 border-t border-slate-900 text-center text-slate-600">
                <p>© {new Date().getFullYear()} {user.name}. Powered by Portfolio.AI</p>
            </footer>
        </div>
    )
}
