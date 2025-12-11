import prisma from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { auth } from "@/auth"
import { EditProjectForm } from "./edit-form"

async function getProject(projectId: string, userId: string) {
    return await prisma.project.findFirst({
        where: {
            id: projectId,
            userId: userId
        },
    })
}

interface Props {
    params: {
        id: string
    }
}

export default async function EditProjectPage({ params }: Props) {
    const session = await auth()
    if (!session?.user?.id) redirect("/login")

    const { id } = await params;
    const project = await getProject(id, session.user.id)

    if (!project) {
        notFound()
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Edit Project</h2>
                <p className="text-muted-foreground">
                    Refine the AI-generated context and project details.
                </p>
            </div>
            <EditProjectForm project={project} />
        </div>
    )
}
