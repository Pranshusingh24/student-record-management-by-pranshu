import { pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const students = pgTable("students", {
  id: serial().primaryKey(),
  studentId: varchar("student_id", { length: 20 }).notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text().notNull().unique(),
  phone: varchar({ length: 20 }),
  dateOfBirth: varchar("date_of_birth", { length: 10 }),
  grade: varchar({ length: 20 }),
  address: text(),
  enrollmentDate: varchar("enrollment_date", { length: 10 }),
  status: varchar({ length: 20 }).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;
