CREATE TABLE `admin_expo_push_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`token` text NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_expo_push_tokens_token_unique` ON `admin_expo_push_tokens` (`token`);