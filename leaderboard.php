<?php
// ═══════════════════════════════════════
// ChemiGo API — Leaderboard
// GET /api/leaderboard.php?class_code=KIMIA10A  → ranking satu kelas
// GET /api/leaderboard.php?class_code=ALL_GLOBAL → ranking semua kelas
// Kompatibel PHP 7.x
// ═══════════════════════════════════════
require_once 'config.php';

$user = getAuthUser();
$db   = getDB();

$classCode = isset($_GET['class_code']) ? strtoupper(trim($_GET['class_code'])) : $user['class_code'];
$isGlobal  = ($classCode === 'ALL_GLOBAL');

if ($isGlobal) {
    $stmt = $db->prepare('
        SELECT u.id, u.name, u.class_code,
            COALESCE(p.xp,0) AS xp, COALESCE(p.level,1) AS level,
            COALESCE(p.streak,0) AS streak, COALESCE(p.badges,"{}") AS badges
        FROM users u
        LEFT JOIN progress p ON p.user_id = u.id
        ORDER BY xp DESC
        LIMIT 50
    ');
    $stmt->execute();
} else {
    $stmt = $db->prepare('
        SELECT u.id, u.name, u.class_code,
            COALESCE(p.xp,0) AS xp, COALESCE(p.level,1) AS level,
            COALESCE(p.streak,0) AS streak, COALESCE(p.badges,"{}") AS badges
        FROM users u
        LEFT JOIN progress p ON p.user_id = u.id
        WHERE u.class_code = ?
        ORDER BY xp DESC
        LIMIT 50
    ');
    $stmt->execute(array($classCode));
}

$rows  = $stmt->fetchAll();
$myId  = $user['user_id'];
$result = array();

foreach ($rows as $r) {
    $badges = json_decode($r['badges'], true);
    $badgeIcon = '🧪';
    if (!empty($badges)) {
        $icons = array('perf'=>'⭐','b_lav'=>'⚖️','b_pro'=>'📊','b_dal'=>'⚛️','b_gay'=>'💨','fast'=>'⚡','top3'=>'🏆');
        foreach ($icons as $k => $ico) {
            if (!empty($badges[$k])) { $badgeIcon = $ico; break; }
        }
    }
    $result[] = array(
        'id'         => intval($r['id']),
        'name'       => $r['name'],
        'class_code' => $r['class_code'],
        'xp'         => intval($r['xp']),
        'level'      => intval($r['level']),
        'streak'     => intval($r['streak']),
        'badge'      => $badgeIcon,
        'you'        => intval($r['id']) === $myId,
    );
}

respond(array('success' => true, 'data' => $result));
