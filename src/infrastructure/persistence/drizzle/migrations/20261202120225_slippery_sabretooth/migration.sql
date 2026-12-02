CREATE TABLE `accounts` (
	`provider` text(50) NOT NULL,
	`provider_id` text(100) NOT NULL,
	`user_id` text(24) NOT NULL,
	`password` text,
	`updated_at` integer NOT NULL,
	CONSTRAINT `accounts_pk` PRIMARY KEY(`provider`, `provider_id`),
	CONSTRAINT `fk_accounts_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `recovery_codes` (
	`id` text(24) PRIMARY KEY,
	`user_id` text(24) NOT NULL,
	`code` blob NOT NULL,
	`used_at` integer,
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_recovery_codes_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text(24) PRIMARY KEY,
	`user_id` text(24) NOT NULL,
	`token` blob NOT NULL,
	`expires_at` integer NOT NULL,
	`user_agent` text(255),
	`ip_address` text(255),
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_sessions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `two_factors` (
	`id` text(24) PRIMARY KEY,
	`secret` blob,
	`pending_secret` blob,
	`enabled_at` integer,
	`last_totp_step` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_two_factors_id_users_id_fk` FOREIGN KEY (`id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text(24) PRIMARY KEY,
	`email` text(320) NOT NULL,
	`username` text(20) NOT NULL,
	`role` text NOT NULL,
	`image` text(255),
	`status` text NOT NULL,
	`verified_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `verifications` (
	`id` text(24) PRIMARY KEY,
	`user_id` text(24) NOT NULL,
	`token` blob NOT NULL,
	`type` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_verifications_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX `accounts_user_id_idx` ON `accounts` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `recovery_codes_user_id_code_uq_idx` ON `recovery_codes` (`user_id`,`code`);--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_uq_idx` ON `sessions` (`token`);--> statement-breakpoint
CREATE INDEX `sessions_user_id_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `sessions_expires_at_idx` ON `sessions` (`expires_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_uq_idx` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_uq_idx` ON `users` (`username`);--> statement-breakpoint
CREATE UNIQUE INDEX `verifications_token_uq_idx` ON `verifications` (`token`);--> statement-breakpoint
CREATE INDEX `verifications_user_id_type_idx` ON `verifications` (`user_id`,`type`);--> statement-breakpoint
CREATE INDEX `verifications_expires_at_idx` ON `verifications` (`expires_at`);