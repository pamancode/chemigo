<?php
// ═══════════════════════════════════════
// ChemiGo API — Urutan siswa di kelas
// GET /slot.php → { slot, size, class_code }
// Dipakai agar siswa sekelas mendapat soal berbeda saat bermain bersamaan.
// Tidak mengubah database, hanya membaca tabel users.
// Kompatibel PHP 7.x
// ═══════════════════════════════════════
require_once 'config.php';

$user = getAuthUser();
$db   = getDB();

$stmt = $db->prepare('SELECT COUNT(*) AS n FROM users WHERE class_code = ? AND id < ?');
$stmt->execute(array($user['class_code'], $user['user_id']));
$row  = $stmt->fetch();
$slot = intval($row['n']);

$stmt = $db->prepare('SELECT COUNT(*) AS n FROM users WHERE class_code = ?');
$stmt->execute(array($user['class_code']));
$row  = $stmt->fetch();
$size = intval($row['n']);

respond(array('slot' => $slot, 'size' => $size, 'class_code' => $user['class_code']));
