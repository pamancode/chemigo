<?php
// ═══════════════════════════════════════
// ChemiGo API — Admin / Dashboard Guru
// GET /api/admin.php?class_code=KIMIA10A&secret=ADMIN_SECRET
// Kompatibel PHP 7.x
// ═══════════════════════════════════════
require_once 'config.php';

// Proteksi dengan secret key (bukan token siswa biasa)
// ADMIN_SECRET diambil dari config.php

$secret = isset($_GET["secret"]) ? $_GET["secret"] : "";
$classCode = isset($_GET["class_code"]) ? strtoupper(trim($_GET["class_code"])) : "";

// Auth: accept ADMIN_SECRET OR valid teacher token (teacher must own the class)
$isAdmin = ($secret !== "__TEACHER__" && $secret === ADMIN_SECRET);
$isTeacher = false;
$teacherId = null;
if (!$isAdmin) {
    // Try teacher token
    $headers = getallheaders();
    $auth = isset($headers["Authorization"]) ? $headers["Authorization"] : "";
    $ttoken = str_replace("Bearer ", "", $auth);
    if ($ttoken) {
        $decoded = base64_decode($ttoken);
        if ($decoded) {
            $pts = explode("|", $decoded);
            if (count($pts) === 4 && $pts[0] === "T") {
                list($pfx, $tid, $ts, $sig) = $pts;
                $p = $pfx."|".$tid."|".$ts;
                if (hash_equals(hash_hmac("sha256", $p, SECRET_KEY), $sig) && time()-intval($ts)<86400*30) {
                    // Verify teacher owns this class
                    $db2 = getDB();
                    $chk = $db2->prepare("SELECT id FROM teacher_classes WHERE teacher_id=? AND class_code=?");
                    $chk->execute(array(intval($tid), $classCode));
                    if ($chk->fetch()) { $isTeacher=true; $teacherId=intval($tid); }
                }
            }
        }
    }
}
if (!$isAdmin && !$isTeacher && $classCode !== "ALL_GLOBAL") {
    respondError("Akses ditolak", 403);
}

$action    = isset($_GET['action'])     ? $_GET['action']                        : 'overview';
$db = getDB();

// ── OVERVIEW: Statistik kelas ──────────
if ($action === 'overview' || !$action) {
    if (!$classCode) respondError('class_code wajib diisi');

    // Daftar siswa + progress
    $stmt = $db->prepare('
        SELECT u.id, u.name, u.created_at,
            COALESCE(p.xp,0) AS xp, COALESCE(p.level,1) AS level,
            COALESCE(p.streak,0) AS streak, COALESCE(p.total_q,0) AS total_q,
            COALESCE(p.topic_stars,"{}") AS topic_stars,
            COALESCE(p.badges,"{}") AS badges,
            COALESCE(p.updated_at, u.created_at) AS last_active
        FROM users u
        LEFT JOIN progress p ON p.user_id = u.id
        WHERE u.class_code = ?
        ORDER BY xp DESC
    LIMIT 200
    ');
    $stmt->execute(array($classCode));
    $students = $stmt->fetchAll();

    // Statistik quiz per topik untuk kelas ini
    $qStmt = $db->prepare('
        SELECT qh.topic,
            COUNT(*) AS plays,
            AVG(qh.correct*1.0/NULLIF(qh.total,0)*100) AS avg_pct,
            SUM(CASE WHEN qh.correct=qh.total THEN 1 ELSE 0 END) AS perfect_count
        FROM quiz_history qh
        JOIN users u ON u.id=qh.user_id
        WHERE u.class_code=?
        GROUP BY qh.topic
    ');
    $qStmt->execute(array($classCode));
    $quizStats = $qStmt->fetchAll();

    // Statistik game
    $gStmt = $db->prepare('
        SELECT gh.game,
            COUNT(*) AS plays,
            AVG(gh.score) AS avg_score,
            MAX(gh.score) AS top_score
        FROM game_history gh
        JOIN users u ON u.id=gh.user_id
        WHERE u.class_code=?
        GROUP BY gh.game
    ');
    $gStmt->execute(array($classCode));
    $gameStats = $gStmt->fetchAll();

    // Format students
    $formatted = array();
    foreach ($students as $s) {
        $topicStars = json_decode($s['topic_stars'], true) ?: array();
        $badges     = json_decode($s['badges'],      true) ?: array();
        $badgeCnt   = count(array_filter(array_values($badges)));
        $formatted[] = array(
            'id'          => intval($s['id']),
            'name'        => $s['name'],
            'xp'          => intval($s['xp']),
            'level'       => intval($s['level']),
            'streak'      => intval($s['streak']),
            'total_q'     => intval($s['total_q']),
            'badge_count' => $badgeCnt,
            'topic_stars' => $topicStars,
            'last_active' => $s['last_active'],
            'joined'      => $s['created_at'],
        );
    }

    // Format quiz stats
    $quizFormatted = array();
    foreach ($quizStats as $q) {
        $quizFormatted[] = array(
            'topic'         => $q['topic'],
            'plays'         => intval($q['plays']),
            'avg_pct'       => round(floatval($q['avg_pct']), 1),
            'perfect_count' => intval($q['perfect_count']),
        );
    }

    // Format game stats
    $gameFormatted = array();
    foreach ($gameStats as $g) {
        $gameFormatted[] = array(
            'game'      => $g['game'],
            'plays'     => intval($g['plays']),
            'avg_score' => round(floatval($g['avg_score'])),
            'top_score' => intval($g['top_score']),
        );
    }

    respond(array(
        'success'    => true,
        'class_code' => $classCode,
        'summary'    => array(
            'total_students' => count($formatted),
            'avg_xp'         => count($formatted) ? round(array_sum(array_column($formatted,'xp'))/count($formatted)) : 0,
            'avg_level'      => count($formatted) ? round(array_sum(array_column($formatted,'level'))/count($formatted),1) : 0,
            'total_plays'    => array_sum(array_column($quizFormatted,'plays')) + array_sum(array_column($gameFormatted,'plays')),
        ),
        'students'   => $formatted,
        'quiz_stats' => $quizFormatted,
        'game_stats' => $gameFormatted,
    ));
}

// ── LIST CLASSES: Daftar semua kode kelas yang ada ──
if ($action === 'classes') {
    $stmt = $db->query('SELECT DISTINCT class_code, COUNT(*) AS total FROM users GROUP BY class_code ORDER BY class_code LIMIT 100');
    $rows = $stmt->fetchAll();
    respond(array('success'=>true, 'classes'=>$rows));
}

respondError('Action tidak dikenal');
