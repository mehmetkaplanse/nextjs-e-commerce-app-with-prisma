import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { getServerSession } from "next-auth";
import prisma from '@/libs/prismadb'


export async function getSession() {
    return await getServerSession(authOptions)
}


export type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>

export async function getCurrentUser() {
    try {
        const session = await getSession()

        if(!session?.user?.email) {
            return null
        }

        const currentUser = await prisma.user.findUnique({
            where: {
                email: session?.user?.email
            }
        })

        if(!currentUser) {
            return null
        }

        // Parola özeti istemci bileşenlerine gitmemeli
        const { hashedPassword, ...safeUser } = currentUser

        return {
            ...safeUser,
            createdAt: currentUser.createdAt.toISOString(),
            updatedAt: currentUser.updatedAt.toISOString(),
            emailVerified: currentUser.emailVerified?.toISOString()
        }

    } catch (error) {
        return null
    }
}