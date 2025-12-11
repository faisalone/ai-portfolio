"use client"

import { useDropzone, type FileRejection } from "react-dropzone"
import { ImagePlus, Trash, UploadCloud, X } from "lucide-react"
import { useState, useCallback } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface FileUploadProps {
    value: string[]
    onChange: (value: string[]) => void
    onRemove: (value: string) => void
    maxFiles?: number
}

import { uploadImage } from "@/app/actions/upload"

export function FileUpload({
    value,
    onChange,
    onRemove,
    maxFiles = 5
}: FileUploadProps) {
    const [loading, setLoading] = useState(false)

    const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
        if (rejectedFiles.length > 0) {
            toast.error("Invalid file type or size")
            return
        }

        setLoading(true)
        try {
            const uploadPromises = acceptedFiles.map(async (file) => {
                const formData = new FormData()
                formData.append("file", file)
                const res = await uploadImage(formData)
                if (res.error) throw new Error(res.error)
                return res.url
            })

            const uploadedUrls = await Promise.all(uploadPromises)
            const validUrls = uploadedUrls.filter((url): url is string => !!url)

            onChange([...value, ...validUrls])
            toast.success("Files uploaded successfully")
        } catch (error) {
            console.error(error)
            toast.error("Upload failed")
        } finally {
            setLoading(false)
        }
    }, [value, onChange])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.webp']
        },
        maxFiles: maxFiles - value.length,
        disabled: loading || value.length >= maxFiles,
    })

    return (
        <div className="space-y-4 w-full">
            {/* Dropzone Area */}
            <div
                {...getRootProps()}
                className={cn(
                    "border-2 border-dashed rounded-xl p-10 transition-all duration-200 ease-in-out cursor-pointer flex flex-col items-center justify-center gap-2 text-center",
                    isDragActive ? "border-primary bg-primary/10" : "border-border bg-muted/50 hover:bg-muted/80 hover:border-primary/50",
                    (loading || value.length >= maxFiles) && "opacity-50 cursor-not-allowed"
                )}
            >
                <input {...getInputProps()} />
                <div className="p-4 rounded-full bg-background shadow-sm ring-1 ring-border">
                    <UploadCloud className={cn("h-8 w-8", isDragActive ? "text-primary" : "text-muted-foreground")} />
                </div>
                <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-200">
                        {loading ? "Uploading..." : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-xs text-slate-500">
                        SVG, PNG, JPG or GIF (max 4MB)
                    </p>
                </div>
            </div>

            {/* Preview Grid */}
            {value.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {value.map((url) => (
                        <div key={url} className="relative aspect-square rounded-lg overflow-hidden border border-slate-800 group bg-slate-900">
                            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                    type="button"
                                    onClick={() => onRemove(url)}
                                    variant="destructive"
                                    size="icon"
                                    className="h-6 w-6 rounded-full"
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                            <img
                                src={url}
                                alt="Uploaded image"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
