import { PrismaClient } from "@prisma/client";
import type { Meeting } from "@prisma/client";
import type { MeetingRecord, ActionItem } from "./types";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Prisma stores the JSON array fields as raw strings on SQLite.
// This helper deserializes them into typed arrays.
export function castMeeting(raw: Meeting): MeetingRecord {
  return {
    ...raw,
    decisions: JSON.parse(raw.decisions) as string[],
    actionItems: JSON.parse(raw.actionItems) as ActionItem[],
    openQuestions: JSON.parse(raw.openQuestions) as string[],
  };
}
