import { prisma } from '../config/db';
import { User, UserPreference } from '@prisma/client';

export class UserRepository {
    // Create a new user
    static async create(data: {
        name: string;
        email: string;
        password: string;
    }): Promise<User> {
        return prisma.user.create({
            data,
        });
    }

    // Find User by email
    static async findByEmail(email:string): Promise<User | null> {
        return prisma.user.findUnique({
            where: {email},
        })
    }

    // Find user by ID
    static async findById(id :string): Promise<User | null> {
        return prisma.user.findUnique({
            where: {id}
        })
    }

    // Get user with preferences
    static async findByIdWithPreferences(userId: string) {
        return prisma.user.findUnique({
            where: { id: userId },
            include: {
                preferences: true,
            },
        });
    }

    // Update user
    static async update(userId: string, data: Partial<User>): Promise<User> {
        return prisma.user.update({
            where: { id: userId },
            data,
        });
    }

    // Delete user
    static async delete(userId: string): Promise<User> {
        return prisma.user.delete({
           where: { id: userId },
        });
    }

    // Create or update user preferences
    static async upsertPreferences(
        userId: string,
        data: {
            preferredGenres?: string[];
            dislikedGenres?: string[];
            prefersAnime?: boolean;
            prefersMovies?: boolean;
            prefersSeries?: boolean;
        }
    ): Promise<UserPreference> {
            return prisma.userPreference.upsert({
            where: { userId },
            create: {
                userId,
                ...data,
            },
            update: data,
        });
    }

    // Get User Preferences
    static async getPreferences(userId: string): Promise<UserPreference | null> {
        return prisma.userPreference.findUnique({
            where: { userId },
        });
    }
}

