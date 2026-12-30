CREATE TABLE "rounds" (
	"id" uuid PRIMARY KEY,
	"owner" uuid NOT NULL,
	"daily_date" text,
	"turns" integer NOT NULL,
	"outcome" text NOT NULL,
	"transcript" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "rounds_daily_owner" ON "rounds" ("daily_date","owner");--> statement-breakpoint
CREATE INDEX "rounds_owner_created" ON "rounds" ("owner","created_at");