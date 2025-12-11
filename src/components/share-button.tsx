"use client"

import { Button } from "@/components/ui/button"
import { Share2, Check } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

export function ShareButton({ url }: { url: string }) {
    const [copied, setCopied] = useState(false)

    const onCopy = () => {
        navigator.clipboard.writeText(url)
        setCopied(true)
        toast.success("Public link copied to clipboard!")

        setTimeout(() => {
            setCopied(false)
        }, 2000)
    }

    return (
        <Button onClick={onCopy} size="sm" variant="outline" className="gap-2">
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? "Copied" : "Share"}
        </Button>
    )
}
