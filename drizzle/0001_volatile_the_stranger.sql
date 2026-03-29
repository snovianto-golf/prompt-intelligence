CREATE TABLE `prompt_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`originalPrompt` text NOT NULL,
	`resultJson` text NOT NULL,
	`promptType` varchar(64),
	`score` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prompt_history_id` PRIMARY KEY(`id`)
);
