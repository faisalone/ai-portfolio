
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log("Attempting to connect to database...");
    try {
        // Attempt a simple write
        console.log("Creating a test user...");
        const user = await prisma.user.create({
            data: {
                name: "Test User",
                email: "test-" + Date.now() + "@example.com",
                password: "hashedpassword123"
            }
        });
        console.log("User created successfully:", user.id);
    } catch (e: any) {
        console.error("Error occurred:");
        console.log(e.message);
        if (e.code) console.log("Error Code:", e.code);
    } finally {
        await prisma.$disconnect();
    }
}

main();
