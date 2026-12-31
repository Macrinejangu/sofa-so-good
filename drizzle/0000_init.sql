CREATE TABLE `checkin_proof` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`photo_uri` text NOT NULL,
	`taken_at` text NOT NULL,
	`lat` real,
	`lng` real,
	`distance_from_gym_m` real,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `workout_session`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `cycle_log` (
	`id` text PRIMARY KEY NOT NULL,
	`period_start` text NOT NULL,
	`symptoms` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `daily_habits` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`protein` integer DEFAULT false NOT NULL,
	`eaten_enough` integer DEFAULT false NOT NULL,
	`activity_done` integer DEFAULT false NOT NULL,
	`steps_hit` integer DEFAULT false NOT NULL,
	`water` integer DEFAULT false NOT NULL,
	`movement_breaks` integer DEFAULT false NOT NULL,
	`sleep` integer DEFAULT false NOT NULL,
	`steps` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `daily_habits_date_unique` ON `daily_habits` (`date`);--> statement-breakpoint
CREATE TABLE `daily_weight` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`weight_kg` real NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `daily_weight_date_unique` ON `daily_weight` (`date`);--> statement-breakpoint
CREATE TABLE `exemption` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`reason` text NOT NULL,
	`note` text,
	`used_free_pass` integer NOT NULL,
	`partner_approved` integer,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `penalty` (
	`id` text PRIMARY KEY NOT NULL,
	`missed_date` text NOT NULL,
	`amount_kes` integer DEFAULT 5000 NOT NULL,
	`due_at` text NOT NULL,
	`destination` text,
	`screenshot_uri` text,
	`ocr_amount_kes` integer,
	`ocr_date` text,
	`txn_code` text,
	`verified` integer DEFAULT false NOT NULL,
	`paid_at` text,
	`shared_with_partner_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `penalty_txn_code_idx` ON `penalty` (`txn_code`);--> statement-breakpoint
CREATE TABLE `planned_break` (
	`id` text PRIMARY KEY NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`reason` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` text PRIMARY KEY NOT NULL,
	`display_name` text,
	`programme_start` text NOT NULL,
	`height_cm` real NOT NULL,
	`target_weight_min_kg` real NOT NULL,
	`target_weight_max_kg` real NOT NULL,
	`savage_level` text DEFAULT 'savage' NOT NULL,
	`gym_lat` real,
	`gym_lng` real,
	`gym_radius_m` integer DEFAULT 150 NOT NULL,
	`partner_name` text DEFAULT 'Accountability Partner' NOT NULL,
	`partner_whatsapp` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `progress_photo` (
	`id` text PRIMARY KEY NOT NULL,
	`checkin_id` text NOT NULL,
	`pose` text NOT NULL,
	`photo_uri` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	FOREIGN KEY (`checkin_id`) REFERENCES `weekly_checkin`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `reschedule` (
	`id` text PRIMARY KEY NOT NULL,
	`from_date` text NOT NULL,
	`to_date` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `set_log` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`set_number` integer NOT NULL,
	`weight_kg` real,
	`reps` integer,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `workout_session`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `weekly_checkin` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`weight_kg` real,
	`waist_in` real,
	`hips_in` real,
	`chest_in` real,
	`upper_arm_in` real,
	`thigh_in` real,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workout_session` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`block_id` text NOT NULL,
	`week` integer NOT NULL,
	`weekday` text NOT NULL,
	`location` text DEFAULT 'gym' NOT NULL,
	`started_at` text,
	`finished_at` text,
	`notes` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `workout_session_date_idx` ON `workout_session` (`date`);