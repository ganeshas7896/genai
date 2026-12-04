<?php
require 'config.php';
session_start();
header('Content-Type: application/json');
$a = $_GET['action'] ?? '';
$in = json_decode(file_get_contents('php://input'), true) ?: [];
function out($ok, $msg = '', $extra = []) { echo json_encode(array_merge(['ok'=>$ok,'msg'=>$msg], $extra)); exit; }

// Exactly one uppercase letter, rest lowercase letters/digits/underscore, 3-30 chars
function valid_user($u) { return preg_match('/^[a-z0-9_]*[A-Z][a-z0-9_]*$/', $u) && strlen($u) >= 3 && strlen($u) <= 30; }

try {
  if ($a === 'me') out(isset($_SESSION['user']), '', ['user' => $_SESSION['user'] ?? null]);
  if ($a === 'logout') { session_destroy(); out(true, 'Logged out'); }

  $u = trim($in['username'] ?? ''); $p = $in['password'] ?? '';
  if (!valid_user($u)) out(false, 'Username needs exactly one uppercase letter, the rest lowercase (3-30 characters).');
  if (strlen($p) < 6) out(false, 'Password must be at least 6 characters.');

  if ($a === 'register') {
    $s = db()->prepare('SELECT id FROM users WHERE username=?'); $s->execute([$u]);
    if ($s->fetch()) out(false, 'That username is taken.');
    db()->prepare('INSERT INTO users(username,password_hash) VALUES(?,?)')->execute([$u, password_hash($p, PASSWORD_DEFAULT)]);
    $_SESSION['user'] = $u; out(true, 'Account created', ['user'=>$u]);
  }
  if ($a === 'login') {
    $s = db()->prepare('SELECT password_hash FROM users WHERE username=?'); $s->execute([$u]);
    $r = $s->fetch(PDO::FETCH_ASSOC);
    if (!$r || !password_verify($p, $r['password_hash'])) out(false, 'Wrong username or password.');
    session_regenerate_id(true); $_SESSION['user'] = $u; out(true, 'Welcome back', ['user'=>$u]);
  }
  out(false, 'Unknown action');
} catch (Exception $e) { out(false, 'Server error. Check config.php and that schema.sql was imported.'); }
