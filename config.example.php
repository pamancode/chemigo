<?php
// ═══════════════════════════════════════
// ChemiGo — Konfigurasi Database
// Kompatibel PHP 7.x
// ═══════════════════════════════════════

define('DB_HOST', 'localhost');
define('DB_NAME', 'nama_database');
define('DB_USER', 'user_database');
define('DB_PASS', 'password_database');  // ← isi dengan password database
define('DB_CHARSET', 'utf8mb4');
define('SECRET_KEY', 'ganti-dengan-string-acak-panjang');
define('ADMIN_SECRET', 'ganti-dengan-secret-admin');

function getDB() {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = "mysql:host=".DB_HOST.";dbname=".DB_NAME.";charset=".DB_CHARSET;
        $options = array(
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        );
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    }
    return $pdo;
}

function respond($data, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    echo json_encode($data);
    exit;
}

function respondError($msg, $code = 400) {
    respond(array('success' => false, 'error' => $msg), $code);
}

function makeToken($userId, $classCode) {
    $payload = $userId . '|' . $classCode . '|' . time();
    return base64_encode($payload . '|' . hash_hmac('sha256', $payload, SECRET_KEY));
}

function verifyToken($token) {
    $decoded = base64_decode($token);
    if (!$decoded) return null;
    $parts = explode('|', $decoded);
    if (count($parts) !== 4) return null;
    list($userId, $classCode, $ts, $sig) = $parts;
    $payload = $userId . '|' . $classCode . '|' . $ts;
    if (!hash_equals(hash_hmac('sha256', $payload, SECRET_KEY), $sig)) return null;
    if (time() - intval($ts) > 86400 * 30) return null;
    return array('user_id' => intval($userId), 'class_code' => $classCode);
}

function getAuthUser() {
    $headers = getallheaders();
    $auth = isset($headers['Authorization']) ? $headers['Authorization'] : '';
    if (!$auth) respondError('Token tidak ada', 401);
    $token = str_replace('Bearer ', '', $auth);
    $user = verifyToken($token);
    if (!$user) respondError('Token tidak valid', 401);
    return $user;
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    exit;
}
