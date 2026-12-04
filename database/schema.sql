DROP DATABASE IF EXISTS banana_math_challenge;
CREATE DATABASE banana_math_challenge;
USE banana_math_challenge;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  failed_attempts INT NOT NULL DEFAULT 0,
  locked_until DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE games (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mode ENUM('classic','timeattack','practice') NOT NULL DEFAULT 'classic',
  difficulty ENUM('easy','medium','hard') NOT NULL,
  score INT NOT NULL DEFAULT 0,
  lives_left TINYINT NOT NULL DEFAULT 3,
  streak INT NOT NULL DEFAULT 0,
  best_streak INT NOT NULL DEFAULT 0,
  hints_used TINYINT NOT NULL DEFAULT 0,
  ends_at_ms BIGINT NULL,            -- Time Attack deadline (server clock)
  status ENUM('active','finished') NOT NULL DEFAULT 'active',
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_board (mode, status, score)
);

CREATE TABLE rounds (
  id INT AUTO_INCREMENT PRIMARY KEY,
  game_id INT NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  solution TINYINT NOT NULL,         -- secret: never sent before answering
  guess TINYINT NULL,
  is_correct BOOLEAN NULL,           -- NULL = not answered yet
  hint_used BOOLEAN NOT NULL DEFAULT 0,
  time_ms INT NULL,
  issued_at_ms BIGINT NOT NULL,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE user_achievements (
  user_id INT NOT NULL,
  code VARCHAR(30) NOT NULL,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, code),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
