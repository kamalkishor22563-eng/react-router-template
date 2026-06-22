CREATE TABLE "inquiries" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"message" text NOT NULL,
	"ai_response" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
