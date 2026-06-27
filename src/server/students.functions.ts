import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { db } from "../../db/index.js";
import { students } from "../../db/schema.js";
import { eq, desc, ilike, or } from "drizzle-orm";

const StudentSchema = z.object({
  studentId: z.string().min(1, "Student ID is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  grade: z.string().optional(),
  address: z.string().optional(),
  enrollmentDate: z.string().optional(),
  status: z.enum(["active", "inactive", "graduated", "suspended"]).default("active"),
});

export const getStudents = createServerFn({ method: "GET" })
  .inputValidator((data: { search?: string }) => data)
  .handler(async ({ data }) => {
    if (data?.search) {
      const s = `%${data.search}%`;
      return db
        .select()
        .from(students)
        .where(
          or(
            ilike(students.firstName, s),
            ilike(students.lastName, s),
            ilike(students.email, s),
            ilike(students.studentId, s),
            ilike(students.grade, s)
          )
        )
        .orderBy(desc(students.createdAt));
    }
    return db.select().from(students).orderBy(desc(students.createdAt));
  });

export const getStudent = createServerFn({ method: "GET" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    const result = await db.select().from(students).where(eq(students.id, data.id));
    return result[0] ?? null;
  });

export const createStudent = createServerFn({ method: "POST" })
  .inputValidator(StudentSchema)
  .handler(async ({ data }) => {
    const [student] = await db.insert(students).values(data).returning();
    return student;
  });

export const updateStudent = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.number() }).merge(StudentSchema))
  .handler(async ({ data }) => {
    const { id, ...values } = data;
    const [student] = await db
      .update(students)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(students.id, id))
      .returning();
    return student;
  });

export const deleteStudent = createServerFn({ method: "POST" })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await db.delete(students).where(eq(students.id, data.id));
    return { success: true };
  });

export const getStudentStats = createServerFn({ method: "GET" }).handler(async () => {
  const all = await db.select().from(students);
  const total = all.length;
  const active = all.filter((s) => s.status === "active").length;
  const inactive = all.filter((s) => s.status === "inactive").length;
  const graduated = all.filter((s) => s.status === "graduated").length;
  const suspended = all.filter((s) => s.status === "suspended").length;

  const gradeCounts: Record<string, number> = {};
  for (const s of all) {
    const g = s.grade ?? "Unknown";
    gradeCounts[g] = (gradeCounts[g] ?? 0) + 1;
  }

  return { total, active, inactive, graduated, suspended, gradeCounts };
});
