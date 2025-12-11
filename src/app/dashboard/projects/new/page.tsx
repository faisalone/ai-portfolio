"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { createProject } from "@/app/actions/project"
import { useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { FileUpload } from "@/components/ui/file-upload"

export default function NewProjectPage() {
    const [loading, setLoading] = useState(false)
    const [images, setImages] = useState<string[]>([])

    // We wrap the server action to handle the extra state (images)
    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)

        const formData = new FormData(event.currentTarget)

        // Add images to a flat object we will pass to the action's validation manual step
        // OR we can't easily pass arrays via FormData standardly without repeat keys.
        // Let's call the action with an object directly since we are client-side.

        const payload = {
            title: formData.get("title") as string,
            description: formData.get("description") as string,
            category: formData.get("category") as string,
            images: images
        }

        const result = await createProject(payload)

        if (result?.error) {
            toast.error(result.error)
            setLoading(false)
        }
        // Redirect is handled by the server action
    }

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Create New Project</h1>
            <div className="bg-card p-6 rounded-lg border shadow-sm">
                <form onSubmit={onSubmit} className="space-y-6">

                    <div className="space-y-2">
                        <Label>Project Images</Label>
                        <FileUpload
                            value={images}
                            onChange={setImages}
                            onRemove={(url) => setImages(images.filter(i => i !== url))}
                        />
                        <p className="text-xs text-muted-foreground">Upload screenshots. AI will analyze them.</p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="title">Project Title</Label>
                            <Input id="title" name="title" placeholder="e.g. AI Portfolio" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Input id="category" name="category" placeholder="e.g. Web App, SaaS" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description (or Link)</Label>
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Describe your project, paste a GitHub link, or raw text. The more details, the better the AI analysis."
                            required
                            className="min-h-[150px]"
                        />
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {loading ? "Analyzing..." : "Create Project"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
