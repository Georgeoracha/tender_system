-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 04, 2025 at 09:09 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `tender_horizon`
--

-- --------------------------------------------------------

--
-- Table structure for table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `quick_stats`
--

CREATE TABLE `quick_stats` (
  `id` int(11) NOT NULL,
  `label` varchar(100) NOT NULL,
  `value` varchar(50) NOT NULL,
  `trend` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `quick_stats`
--

INSERT INTO `quick_stats` (`id`, `label`, `value`, `trend`) VALUES
(1, 'Total Tenders', '142', '+12%'),
(2, 'Total Spent', '$2.4M', '+8%'),
(3, 'Avg Response Rate', '87%', '+5%'),
(4, 'Total Tenders', '540', '+5%'),
(5, 'Total Spent', '1200000', '-3%'),
(6, 'Avg Response Rate', '87', '+2%');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `type` varchar(50) NOT NULL,
  `report_date` varchar(50) NOT NULL,
  `is_deleted` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`id`, `title`, `description`, `type`, `report_date`, `is_deleted`) VALUES
(1, 'Monthly Tender Report', 'Overview of all tenders created and awarded this month', 'Monthly', 'November 2024', 0),
(2, 'Vendor Performance Analysis', 'Comparative analysis of vendor performance and ratings', 'Quarterly', 'Q4 2024', 0),
(3, 'Budget Utilization Report', 'Financial summary of tender budgets and expenses', 'Monthly', 'November 2024', 0),
(4, 'Application Statistics', 'Analysis of submission rates and vendor participation', 'Weekly', 'Week 48, 2024', 0),
(5, 'test', 'testing', 'test', '2025-11-04', 0),
(7, 'AMRS', 'Avalanche', 'test', '2025-11-04', 0),
(9, 'MEGA PLAZA', 'Construction', 'Mall', '2025-11-04', 0);

-- --------------------------------------------------------

--
-- Table structure for table `submissions`
--

CREATE TABLE `submissions` (
  `id` int(11) NOT NULL,
  `submission_id` varchar(50) NOT NULL,
  `tender` varchar(255) NOT NULL,
  `vendor` varchar(255) NOT NULL,
  `amount` varchar(50) NOT NULL,
  `submission_date` date NOT NULL,
  `status` enum('Under Review','Approved','Rejected') NOT NULL,
  `file_path` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `submissions`
--

INSERT INTO `submissions` (`id`, `submission_id`, `tender`, `vendor`, `amount`, `submission_date`, `status`, `file_path`) VALUES
(1, 'SUB-001', 'IT Infrastructure Upgrade', 'Tech Solutions', '$48,000', '2024-11-28', 'Under Review', NULL),
(2, 'SUB-002', 'Office Furniture Supply', 'Modern Furniture Co', '$23,500', '2024-11-27', 'Approved', NULL),
(3, 'SUB-003', 'Security Services', 'SecureGuard Inc', '$72,000', '2024-11-29', 'Under Review', NULL),
(4, 'SUB-004', 'Catering Services', 'Food Express', '$28,000', '2024-11-25', 'Rejected', NULL),
(5, '', 'test', 'amsol', '50000', '2025-11-03', 'Approved', NULL),
(7, '', 'omega', 'youtube', '50000', '2025-11-03', 'Under Review', NULL),
(8, '', 'TESTING', 'PUREE', '56000', '2025-11-03', 'Approved', NULL),
(9, '', 'pure', 'pure', '78999', '2025-11-03', 'Approved', NULL),
(10, '', 'pureee', 'testing', '78999', '2025-11-04', 'Approved', NULL),
(11, '', 'yarn', 'Yarn', '89000', '2025-11-03', 'Approved', NULL),
(12, '', 'YARN', 'GUISE', '56000', '2025-11-03', 'Approved', NULL),
(13, '', 'chain', 'test', '7800', '2025-11-03', 'Approved', NULL),
(14, '', 'hhh', 'jhh', '7809', '2025-11-03', 'Approved', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `tenders`
--

CREATE TABLE `tenders` (
  `id` int(11) NOT NULL,
  `tender_id` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `budget` decimal(12,2) NOT NULL,
  `deadline` date NOT NULL,
  `status` enum('Open','Closed') DEFAULT 'Open',
  `team` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`team`)),
  `prequalifications` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`prequalifications`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tenders`
--

INSERT INTO `tenders` (`id`, `tender_id`, `title`, `category`, `budget`, `deadline`, `status`, `team`, `prequalifications`) VALUES
(1, 'TND-001', 'MEGA PLAZA', 'FINANCIAL', 15000000.00, '2025-11-03', 'Open', NULL, NULL),
(2, 'TND-002', 'pesa pap', 'FINANCIAL', 89000.00, '2025-11-03', 'Open', NULL, NULL),
(3, 'TND-003', 'pesa pal', 'FINANCIAL', 45000.00, '2025-11-03', 'Open', NULL, NULL),
(4, 'TND-004', 'MEGA PLAZA1', 'FINANCIAL', 15000000.00, '2025-11-03', 'Open', NULL, NULL),
(5, 'TND-005', 'MEGA PLAZA', 'FINANCIAL', 15000000.00, '2025-11-03', 'Open', '[]', '[]'),
(6, 'TND-006', 'SANIA MOTORS', 'FINANCIAL', 15000000.00, '2025-11-03', 'Open', '[]', '[]'),
(7, 'TND-007', 'MILLENIAL', 'ICT', 1700000.00, '2025-11-04', 'Open', NULL, NULL),
(8, 'TND-008', 'MEGA PLAZA4', 'FINANCIAL', 15000000.00, '2025-11-03', 'Open', NULL, NULL),
(9, 'TND-009', 'errickson', 'FINANCIAL', 3223.00, '2025-11-03', 'Open', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `tender_applications`
--

CREATE TABLE `tender_applications` (
  `id` int(11) NOT NULL,
  `tender_id` varchar(50) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `team` varchar(255) DEFAULT NULL,
  `applied_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tender_prequalifications`
--

CREATE TABLE `tender_prequalifications` (
  `id` int(11) NOT NULL,
  `tender_id` int(11) NOT NULL,
  `name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tender_prequalifications`
--

INSERT INTO `tender_prequalifications` (`id`, `tender_id`, `name`) VALUES
(1, 8, 'tester'),
(2, 8, 'testing'),
(3, 9, 'genx');

-- --------------------------------------------------------

--
-- Table structure for table `tender_team`
--

CREATE TABLE `tender_team` (
  `id` int(11) NOT NULL,
  `tender_id` int(11) NOT NULL,
  `name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tender_team`
--

INSERT INTO `tender_team` (`id`, `tender_id`, `name`) VALUES
(1, 8, 'tester'),
(2, 9, 'Lilian');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `role` varchar(50) DEFAULT 'user',
  `profile_picture` varchar(255) DEFAULT NULL,
  `phone_number` varchar(20) DEFAULT NULL,
  `status` enum('active','inactive','pending') DEFAULT 'active',
  `email_notifications` tinyint(1) DEFAULT 1,
  `deadline_reminders` tinyint(1) DEFAULT 1,
  `new_submissions` tinyint(1) DEFAULT 0,
  `system_updates` tinyint(1) DEFAULT 1,
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_expires` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `full_name` varchar(255) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `department` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `name`, `role`, `profile_picture`, `phone_number`, `status`, `email_notifications`, `deadline_reminders`, `new_submissions`, `system_updates`, `reset_token`, `reset_expires`, `created_at`, `updated_at`, `full_name`, `phone`, `department`) VALUES
(1, '', '', NULL, 'user', NULL, NULL, 'active', 0, 0, 0, 0, NULL, NULL, '2025-11-04 11:39:57', '2025-11-04 11:39:57', NULL, NULL, NULL),
(3, 'orachag14@gmail.com', '$2y$10$gWZWd1Ljp/FvVe/rz7WAHOt0SrAiCMlaZBBcWLKTYpdmwOr76t8wy', 'Admin User', 'admin', 'uploads/profile_pictures/6909c1ea6e196_Screenshot 2025-08-15 075933.png', '+254718967656', 'active', 1, 1, 0, 1, 'f9b6588d457f000919b30f7567d20dc00bf6e5098b70c1a10e0981ecd616bdfb', '2025-11-04 16:40:27', '2025-11-04 09:14:10', '2025-11-04 15:40:27', 'GEORGE', NULL, 'TESTING');

-- --------------------------------------------------------

--
-- Table structure for table `user_notifications`
--

CREATE TABLE `user_notifications` (
  `user_id` int(11) NOT NULL,
  `email_notifications` tinyint(1) DEFAULT 1,
  `deadline_reminders` tinyint(1) DEFAULT 1,
  `new_submissions` tinyint(1) DEFAULT 1,
  `system_updates` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `vendors`
--

CREATE TABLE `vendors` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `rating` decimal(3,2) DEFAULT 0.00,
  `contracts` int(11) DEFAULT 0,
  `status` enum('Active','Pending') DEFAULT 'Pending',
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `vendors`
--

INSERT INTO `vendors` (`id`, `name`, `category`, `rating`, `contracts`, `status`, `phone`, `email`, `location`) VALUES
(1, 'GEORGE OMOND ORACHA', 'ICTs', 0.00, 0, 'Active', '', '', ''),
(2, 'GEORGE KILNA', 'FINANCIALs', 0.00, 0, 'Active', '718967656', 'omondigeorge36@gmail.com', 'kenya'),
(4, 'TRACY', 'FINANCIAL', 0.00, 0, 'Active', '718967656', 'orachag14@gmail.com', 'kenya');

-- --------------------------------------------------------

--
-- Table structure for table `visitors`
--

CREATE TABLE `visitors` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `company` varchar(100) DEFAULT NULL,
  `purpose` varchar(255) NOT NULL,
  `contact_number` varchar(50) DEFAULT NULL,
  `time` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('Ongoing','Closed','Unresponsive','On Hold') DEFAULT 'Ongoing'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `visitors`
--

INSERT INTO `visitors` (`id`, `name`, `company`, `purpose`, `contact_number`, `time`, `status`) VALUES
(1, 'test', 'test', 'test', '2111', '2025-11-03 06:17:23', 'Closed'),
(2, 'Penisula ', 'East A A', 'System Trial', '', '2025-11-03 06:31:30', 'Unresponsive'),
(3, 'Kenedy Macharia', 'KILLETON lIMITED', 'TEST', '0718967656', '2025-11-03 07:13:26', 'Ongoing'),
(4, 'kennedy OMONDI', 'PUREE', 'Human Resources Management', '009023', '2025-11-03 07:23:32', 'On Hold'),
(7, 'GEORGE ORACHA', 'G-TECHNOLOGIES', 'SYSTEM INSTALLATION', '0872626372', '2025-11-03 08:06:59', 'Ongoing'),
(8, 'PERIS KIVUNJA', 'SASRA', 'SUPERVISION', '0737262871', '2025-11-03 08:07:52', 'Ongoing'),
(9, 'Elvis Martin', 'EMS Limited', 'Marketing', '0718965533', '2025-11-03 10:56:45', 'On Hold'),
(10, 'george', 'omondi', 'test', '', '2025-11-04 05:53:36', 'Ongoing'),
(11, 'Kenedy macharia', 'AMSOL LTD', 'TENDER', '0718967656', '2025-11-04 05:54:17', 'Closed');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `quick_stats`
--
ALTER TABLE `quick_stats`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `submissions`
--
ALTER TABLE `submissions`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `tenders`
--
ALTER TABLE `tenders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tender_id` (`tender_id`);

--
-- Indexes for table `tender_applications`
--
ALTER TABLE `tender_applications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `tender_prequalifications`
--
ALTER TABLE `tender_prequalifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `tender_team`
--
ALTER TABLE `tender_team`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_notifications`
--
ALTER TABLE `user_notifications`
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `vendors`
--
ALTER TABLE `vendors`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `visitors`
--
ALTER TABLE `visitors`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `quick_stats`
--
ALTER TABLE `quick_stats`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `submissions`
--
ALTER TABLE `submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `tenders`
--
ALTER TABLE `tenders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `tender_applications`
--
ALTER TABLE `tender_applications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `tender_prequalifications`
--
ALTER TABLE `tender_prequalifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `tender_team`
--
ALTER TABLE `tender_team`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `vendors`
--
ALTER TABLE `vendors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `visitors`
--
ALTER TABLE `visitors`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `user_notifications`
--
ALTER TABLE `user_notifications`
  ADD CONSTRAINT `user_notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
