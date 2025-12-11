'use server'

import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
})

export async function uploadImage(formData: FormData) {
    const file = formData.get('file') as File
    if (!file) {
        return { error: 'No file provided' }
    }

    try {
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: 'portfolio_uploads' },
                (error, result) => {
                    if (error) {
                        reject(error)
                        return
                    }
                    resolve(result)
                }
            ).end(buffer)
        })

        return { url: (result as any).secure_url }
    } catch (error) {
        console.error('Upload failed:', error)
        return { error: 'Upload failed' }
    }
}
