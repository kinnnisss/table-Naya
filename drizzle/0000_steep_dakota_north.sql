CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`content` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tickets` (
	`ref` text PRIMARY KEY NOT NULL,
	`token` text NOT NULL,
	`kind` text NOT NULL,
	`day` text NOT NULL,
	`slot` text NOT NULL,
	`seats` integer NOT NULL,
	`status` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`note` text NOT NULL,
	`details` text NOT NULL,
	`total` integer NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tickets_token_unique` ON `tickets` (`token`);--> statement-breakpoint
CREATE INDEX `by_slot` ON `tickets` (`kind`,`day`,`slot`,`status`);--> statement-breakpoint
CREATE INDEX `by_creation` ON `tickets` (`created`);