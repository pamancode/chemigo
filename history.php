<?php
// ═══════════════════════════════════════
// ChemiGo API — Riwayat Quiz & Game
// POST /api/history.php?type=quiz
// POST /api/history.php?type=game
// GET  /api/history.php           → ambil riwayat user
// Kompatibel PHP 7.x
// ═══════════════════════════════════════
require_once 'config.php';

$user   = getAuthUser();
$db     = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$type   = isset($_GET['type']) ? $_GET['type'] : '';

// ── GET — ambil riwayat ───────────────
if ($method === 'GET') {
    $quizStmt = $db->prepare('
        SELECT topic, score, correct, total, speed_mode, played_at
        FROM quiz_history WHERE user_id = ?
        ORDER BY played_at DESC LIMIT 20
    ');
    $quizStmt->execute(array($user['user_id']));
    $quizRows = $quizStmt->fetchAll();

    $gameStmt = $db->prepare('
        SELECT game, score, correct, total, played_at
        FROM game_history WHERE user_id = ?
        ORDER BY played_at DESC LIMIT 20
    ');
    $gameStmt->execute(array($user['user_id']));
    $gameRows = $gameStmt->fetchAll();

    // Format
    $quiz = array();
    foreach ($quizRows as $r) {
        $quiz[] = array(
            'topic'      => $r['topic'],
            'score'      => intval($r['score']),
            'correct'    => intval($r['correct']),
            'total'      => intval($r['total']),
            'speed_mode' => (bool)$r['speed_mode'],
            'played_at'  => $r['played_at'],
        );
    }
    $games = array();
    foreach ($gameRows as $r) {
        $games[] = array(
            'game'      => $r['game'],
            'score'     => intval($r['score']),
            'correct'   => intval($r['correct']),
            'total'     => intval($r['total']),
            'played_at' => $r['played_at'],
        );
    }

    respond(array('success' => true, 'quiz' => $quiz, 'games' => $games));
}

// ── POST — simpan riwayat ─────────────
if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);
    if (!$body) respondError('Body tidak valid');

    if ($type === 'quiz') {
        $topic      = isset($body['topic'])      ? $body['topic']           : 'all';
        $score      = isset($body['score'])      ? intval($body['score'])   : 0;
        $correct    = isset($body['correct'])    ? intval($body['correct']) : 0;
        $total      = isset($body['total'])      ? intval($body['total'])   : 0;
        $speedMode  = isset($body['speed_mode']) ? ($body['speed_mode'] ? 1 : 0) : 0;

        $stmt = $db->prepare('
            INSERT INTO quiz_history (user_id, topic, score, correct, total, speed_mode)
            VALUES (?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute(array($user['user_id'], $topic, $score, $correct, $total, $speedMode));
        respond(array('success' => true));
    }

    if ($type === 'game') {
        $game    = isset($body['game'])    ? $body['game']            : 'unknown';
        $score   = isset($body['score'])   ? intval($body['score'])   : 0;
        $correct = isset($body['correct']) ? intval($body['correct']) : 0;
        $total   = isset($body['total'])   ? intval($body['total'])   : 0;

        $stmt = $db->prepare('
            INSERT INTO game_history (user_id, game, score, correct, total)
            VALUES (?, ?, ?, ?, ?)
        ');
        $stmt->execute(array($user['user_id'], $game, $score, $correct, $total));
        respond(array('success' => true));
    }

    respondError('Type tidak dikenal. Gunakan ?type=quiz atau ?type=game');
}

respondError('Method tidak dikenal');
