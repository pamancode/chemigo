-- ═══════════════════════════════════════
-- ChemiGo Database Schema
-- ⚠️ CARA IMPORT DI NIAGAHOSTER / cPANEL:
--
-- 1. cPanel → MySQL Databases → buat database baru
--    (nama jadi: prefix_chemigo, misal: cpses_xxx_chemigo)
-- 2. Buat MySQL User baru, lalu Add User ke database (ALL PRIVILEGES)
-- 3. Edit config.php: isi DB_NAME, DB_USER, DB_PASS sesuai yang dibuat
-- 4. phpMyAdmin → pilih database tadi → tab Import → pilih file ini → Go
-- ═══════════════════════════════════════

SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- Tabel siswa
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  class_code  VARCHAR(20)  NOT NULL,
  pin         VARCHAR(255) NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_class (class_code),
  UNIQUE KEY unique_name_class (name, class_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel progress (XP, level, streak, badges)
CREATE TABLE IF NOT EXISTS progress (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  xp          INT DEFAULT 0,
  level       INT DEFAULT 1,
  streak      INT DEFAULT 0,
  last_date   DATE DEFAULT NULL,
  topic_stars LONGTEXT DEFAULT NULL,
  badges      LONGTEXT DEFAULT NULL,
  total_q     INT DEFAULT 0,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel riwayat quiz
CREATE TABLE IF NOT EXISTS quiz_history (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  topic       VARCHAR(20) NOT NULL,
  score       INT DEFAULT 0,
  correct     INT DEFAULT 0,
  total       INT DEFAULT 0,
  speed_mode  TINYINT(1) DEFAULT 0,
  played_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel riwayat game
CREATE TABLE IF NOT EXISTS game_history (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  game        VARCHAR(30) NOT NULL,
  score       INT DEFAULT 0,
  correct     INT DEFAULT 0,
  total       INT DEFAULT 0,
  played_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel guru
CREATE TABLE IF NOT EXISTS teachers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  pin         VARCHAR(255) NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel kode kelas milik guru (1 guru bisa banyak kelas)
CREATE TABLE IF NOT EXISTS teacher_classes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  teacher_id  INT NOT NULL,
  class_code  VARCHAR(20) NOT NULL,
  class_name  VARCHAR(100) DEFAULT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
  UNIQUE KEY unique_code (class_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
