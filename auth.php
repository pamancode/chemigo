<?php
// ═══════════════════════════════════════
// ChemiGo API — Auth (Register & Login)
// POST /api/auth.php?action=register
// POST /api/auth.php?action=login
// Kompatibel PHP 7.x
// ═══════════════════════════════════════
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$body   = json_decode(file_get_contents('php://input'), true);
if (!$body) $body = array();

// ── REGISTER ──────────────────────────
if ($action === 'register') {
    $name      = isset($body['name'])       ? trim($body['name'])       : '';
    $classCode = isset($body['class_code']) ? strtoupper(trim($body['class_code'])) : '';
    $pin       = isset($body['pin'])        ? trim($body['pin'])        : '';

    if (strlen($name) < 2)       respondError('Nama minimal 2 karakter');
    if (strlen($classCode) < 3)  respondError('Kode kelas minimal 3 karakter');
    if (strlen($pin) < 4)        respondError('PIN minimal 4 digit');
    if (!ctype_digit($pin))      respondError('PIN hanya boleh angka');

    $db = getDB();

    // Cek duplikat nama di kelas yang sama
    $chk = $db->prepare('SELECT id FROM users WHERE name = ? AND class_code = ?');
    $chk->execute(array($name, $classCode));
    if ($chk->fetch()) respondError('Nama sudah dipakai di kelas ini. Pilih nama lain.');

    $pinHash = password_hash($pin, PASSWORD_DEFAULT);
    $stmt = $db->prepare('INSERT INTO users (name, class_code, pin) VALUES (?, ?, ?)');
    $stmt->execute(array($name, $classCode, $pinHash));
    $userId = $db->lastInsertId();

    // Buat baris progress kosong
    $prog = $db->prepare('INSERT INTO progress (user_id, xp, level, streak) VALUES (?, 0, 1, 0)');
    $prog->execute(array($userId));

    $token = makeToken($userId, $classCode);
    respond(array(
        'success'    => true,
        'token'      => $token,
        'user_id'    => intval($userId),
        'name'       => $name,
        'class_code' => $classCode,
    ));
}

// ── LOGIN ──────────────────────────────
if ($action === 'login') {
    $name      = isset($body['name'])       ? trim($body['name'])       : '';
    $classCode = isset($body['class_code']) ? strtoupper(trim($body['class_code'])) : '';
    $pin       = isset($body['pin'])        ? trim($body['pin'])        : '';

    if (!$name || !$classCode || !$pin) respondError('Nama, kode kelas, dan PIN wajib diisi');

    $db   = getDB();
    $stmt = $db->prepare('SELECT id, pin FROM users WHERE name = ? AND class_code = ?');
    $stmt->execute(array($name, $classCode));
    $user = $stmt->fetch();

    if (!$user || !password_verify($pin, $user['pin'])) {
        respondError('Nama, kode kelas, atau PIN salah');
    }

    $token = makeToken($user['id'], $classCode);
    respond(array(
        'success'    => true,
        'token'      => $token,
        'user_id'    => intval($user['id']),
        'name'       => $name,
        'class_code' => $classCode,
    ));
}

respondError('Action tidak dikenal');
