<?php
// ═══════════════════════════════════════
// ChemiGo API — Progress
// GET  /api/progress.php  → ambil progress user
// POST /api/progress.php  → simpan progress user
// Kompatibel PHP 7.x
// ═══════════════════════════════════════
require_once 'config.php';

$user = getAuthUser();
$db   = getDB();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->prepare('SELECT xp, level, streak, last_date, topic_stars, badges, total_q FROM progress WHERE user_id = ?');
    $stmt->execute(array($user['user_id']));
    $row = $stmt->fetch();
    if (!$row) {
        respond(array('xp'=>0,'level'=>1,'streak'=>0,'last_date'=>null,'topic_stars'=>null,'badges'=>null,'total_q'=>0));
    }
    respond(array(
        'xp'          => intval($row['xp']),
        'level'       => intval($row['level']),
        'streak'      => intval($row['streak']),
        'last_date'   => $row['last_date'],
        'topic_stars' => $row['topic_stars'] ? json_decode($row['topic_stars'], true) : array(),
        'badges'      => $row['badges']      ? json_decode($row['badges'], true)      : array(),
        'total_q'     => intval($row['total_q'] ?? 0),
    ));
}

if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);
    if (!$body) respondError('Body tidak valid');

    $xp          = isset($body['xp'])          ? intval($body['xp'])            : 0;
    $level       = isset($body['level'])        ? intval($body['level'])         : 1;
    $streak      = isset($body['streak'])       ? intval($body['streak'])        : 0;
    $last_date   = isset($body['last_date'])    ? $body['last_date']             : null;
    $topic_stars = isset($body['topic_stars'])  ? json_encode($body['topic_stars']) : null;
    $badges      = isset($body['badges'])       ? json_encode($body['badges'])      : null;
    $total_q     = isset($body['total_q'])      ? intval($body['total_q'])       : 0;

    $stmt = $db->prepare('
        INSERT INTO progress (user_id, xp, level, streak, last_date, topic_stars, badges, total_q)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            xp=VALUES(xp), level=VALUES(level), streak=VALUES(streak),
            last_date=VALUES(last_date), topic_stars=VALUES(topic_stars),
            badges=VALUES(badges), total_q=VALUES(total_q)
    ');
    $stmt->execute(array($user['user_id'], $xp, $level, $streak, $last_date, $topic_stars, $badges, $total_q));
    respond(array('success' => true));
}

respondError('Method tidak dikenal');
