'use client'

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { updateProject } from "@/app/actions/project" // We need to create this

import { FileUpload } from "@/components/ui/file-upload"

const formSchema = z.object({
    title: z.string().min(3),
    description: z.string().min(10),
    content: z.string().optional(),
    tags: z.string().optional(),
    images: z.array(z.string()).optional(),
    category: z.string().optional()
})

export function EditProjectForm({ project }: { project: any }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: project.title,
            description: project.description,
            content: project.content || "",
            tags: project.tags.join(", "),
            images: project.images || [],
            category: project.category || ""
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true)

        const tagArray = values.tags ? values.tags.split(",").map((t: string) => t.trim()).filter((t: string) => t.length > 0) : []

        const result = await updateProject(project.id, {
            ...values,
            tags: tagArray,
            images: values.images || []
        })

        if (result?.error) {
            toast.error(result.error)
            setLoading(false)
        } else {
            toast.success("Project updated!")
            setLoading(false)
            router.refresh()
        }
    }

    return (
        <Card>
            <CardContent className="pt-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                        {/* File Upload Field */}
                        <FormField
                            control={form.control}
                            name="images"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Project Images</FormLabel>
                                    <FormControl>
                                        <FileUpload
                                            value={field.value || []}
                                            onChange={(urls) => field.onChange(urls)}
                                            onRemove={(url) => field.onChange((field.value?.filter((current) => current !== url)) || [])}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid gap-6 md:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Project Title</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="tags"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tags (comma separated)</FormLabel>
                                        <FormControl>
                                            <Input {...field} placeholder="Next.js, React, Design" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Short Description</FormLabel>
                                    <FormControl>
                                        <Textarea className="min-h-[100px]" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>AI Generated Case Study (Markdown)</FormLabel>
                                    <FormControl>
                                        <Textarea className="min-h-[400px] font-mono text-sm" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        You can manually edit the markdown content generated by AI.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end gap-4">
                            <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                            <Button type="submit" disabled={loading}>
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {loading ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
