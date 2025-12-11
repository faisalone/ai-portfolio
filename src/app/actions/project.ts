'use server'

import { z } from "zod"
import prisma from "@/lib/prisma"
import { auth } from "@/auth"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

const projectSchema = z.object({
    title: z.string().min(3),
    description: z.string().min(10),
    images: z.array(z.string()).optional(),
    category: z.string().optional(),
})

export async function createProject(formData: z.infer<typeof projectSchema>) {
    const session = await auth()
    if (!session?.user?.id) {
        return { error: "Unauthorized" }
    }

    const validatedFields = projectSchema.safeParse(formData)

    if (!validatedFields.success) {
        return { error: "Invalid fields" }
    }

    const { title, description, images, category } = validatedFields.data

    try {
        const project = await prisma.project.create({
            data: {
                title,
                description,
                userId: session.user.id,
                images: images || [],
                tags: [],
                category: category || "Uncategorized"
            },
        })

        // Trigger AI Analysis interactively
        try {
            const { generateProjectContext } = await import("@/lib/ai");
            // Pass the first image if available for multimodal analysis
            const aiContext = await generateProjectContext(description, images?.[0]);

            await prisma.project.update({
                where: { id: project.id },
                data: {
                    title: aiContext.title_suggestion || title,
                    content: aiContext.case_study,
                    tags: aiContext.technical_tags
                }
            });
        } catch (aiError) {
            console.error("AI Generation failed:", aiError);
        }
    } catch (error) {
        console.error(error)
        return { error: "Failed to create project" }
    }

    revalidatePath("/dashboard")
    redirect("/dashboard")
}

export async function updateProject(projectId: string, data: any) {
    const session = await auth()
    if (!session?.user?.id) return { error: "Unauthorized" }

    try {
        await prisma.project.update({
            where: {
                id: projectId,
                userId: session.user.id
            },
            data: {
                title: data.title,
                description: data.description,
                content: data.content,
                tags: data.tags,
                images: data.images,
                category: data.category
            }
        })
        revalidatePath("/dashboard")
        revalidatePath(`/p/${session.user.id}`) // revalidate public page
        return { success: true }
    } catch (e) {
        return { error: "Failed to update project" }
    }
}
