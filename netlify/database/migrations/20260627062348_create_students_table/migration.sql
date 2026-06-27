CREATE TABLE "students" (
	"id" serial PRIMARY KEY,
	"student_id" varchar(20) NOT NULL UNIQUE,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"phone" varchar(20),
	"date_of_birth" varchar(10),
	"grade" varchar(20),
	"address" text,
	"enrollment_date" varchar(10),
	"status" varchar(20) DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
