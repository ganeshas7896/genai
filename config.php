<?php
// Edit these for your MySQL server / hosting
define('DB_HOST', 'sql307.infinityfree.com');
define('DB_NAME', 'if0_43612676_genaiml');
define('DB_USER', 'if0_43612676');
define('DB_PASS', 'genai1234');
function db() {
  static $pdo;
  if (!$pdo) $pdo = new PDO('mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4', DB_USER, DB_PASS,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
  return $pdo;
}
