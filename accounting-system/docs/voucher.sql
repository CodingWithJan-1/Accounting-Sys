v1

CREATE TABLE vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  voucher_type ENUM('CASH RECEIPT', 'CASH DISBURSEMENT', 'JOURNAL VOUCHER') NOT NULL,
  voucher_number VARCHAR(20) NOT NULL UNIQUE;,
  date_issued DATE NOT NULL,
  payee VARCHAR(255),
  description TEXT,
  total_amount DECIMAL(15,2) DEFAULT 0.00,
  prepared_by INT,
  approved_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prepared_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

updated v1.1

| vouchers | CREATE TABLE `vouchers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `voucher_type` enum('CASH RECEIPT','CASH DISBURSEMENT','JOURNAL VOUCHER') NOT NULL,
  `voucher_number` varchar(20) NOT NULL,
  `date_issued` date NOT NULL,
  `payee` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `total_amount` decimal(15,2) DEFAULT 0.00,
  `prepared_by` int(11) DEFAULT NULL,
  `approved_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `jev_number` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `voucher_number` (`voucher_number`),
  UNIQUE KEY `voucher_number_2` (`voucher_number`),
  UNIQUE KEY `jev_number` (`jev_number`),
  KEY `prepared_by` (`prepared_by`),
  KEY `approved_by` (`approved_by`),
  CONSTRAINT `vouchers_ibfk_1` FOREIGN KEY (`prepared_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `vouchers_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci |

updated v1.2
| vouchers | CREATE TABLE `vouchers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `voucher_type` enum('CASH RECEIPT','CASH DISBURSEMENT','JOURNAL VOUCHER') NOT NULL,
  `voucher_number` varchar(20) NOT NULL,
  `date_issued` date NOT NULL,
  `payee` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `total_amount` decimal(15,2) DEFAULT 0.00,
  `prepared_by` int(11) DEFAULT NULL,
  `approved_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `jev_number` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `voucher_number` (`voucher_number`),
  UNIQUE KEY `voucher_number_2` (`voucher_number`),
  UNIQUE KEY `jev_number` (`jev_number`),
  KEY `prepared_by` (`prepared_by`),
  KEY `approved_by` (`approved_by`),
  CONSTRAINT `vouchers_ibfk_1` FOREIGN KEY (`prepared_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `vouchers_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci |
