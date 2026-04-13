import { PrismaClient, User } from "@prisma/client";
import bcrypt from "bcryptjs";
import { config } from "../env";

// We don’t need BaseDAO anymore because PrismaClient itself handles the DB instance
const prisma = new PrismaClient();

export async function createUser(
  userData: Omit<User, "id" | "createdAt" | "updatedAt">
) {
  const hashedPassword = await bcrypt.hash(
    userData.password,
    config.bcrypt.saltRounds
  );
  const user = await prisma.user.create({
    data: {
      ...userData,
      password: hashedPassword,
    },
  });

  return user;
}

export async function findById(id: string): Promise<User | null> {
  return await prisma.user.findUnique({
    where: { id },
  });
}

export async function findByEmail(email: string): Promise<User | null> {
  return await prisma.user.findUnique({
    where: { email },
  });
}

export async function updateUser(
  id: string,
  userData: Partial<Omit<User, "id" | "password" | "createdAt" | "updatedAt">>
): Promise<User | null> {
  return await prisma.user.update({
    where: { id },
    data: {
      ...userData,
      updatedAt: new Date(),
    },
  });
}

export async function updatePassword(
  id: string,
  newPassword: string
): Promise<void> {
  const hashedPassword = await bcrypt.hash(
    newPassword,
    config.bcrypt.saltRounds
  );

  await prisma.user.update({
    where: { id },
    data: {
      password: hashedPassword,
      updatedAt: new Date(),
    },
  });
}

export async function verifyPassword(
  user: User,
  password: string
): Promise<boolean> {
  return await bcrypt.compare(password, user.password);
}

export async function deleteUser(id: string) {
  const result = await prisma.user.delete({
    where: { id },
  });

  return !!result;
}

export async function list(): Promise<User[]> {
  return await prisma.user.findMany();
}
