<?php
// ═══════════════════════════════════════
// ChemiGo API — Student Profile Edit
// GET  /api/profile.php           → data profil siswa
// POST /api/profile.php?action=update_name
// POST /api/profile.php?action=change_password
// POST /api/profile.php?action=change_class
// ═══════════════════════════════════════
require_once 'config.php';

$user   = getAuthUser();
$db     = getDB();
$action = isset($_GET['action']) ? $_GET['action'] : '';
$body   = json_decode(file_get_contents('php://input'), true);
if (!$body) $body = array();
$uid = $user['user_id'];

// GET profil
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT id,name,class_code,created_at FROM users WHERE id=?');
    $stmt->execute(array($uid)); $u=$stmt->fetch();
    if (!$u) respondError('User tidak ditemukan',404);
    $prog=$db->prepare('SELECT xp,level,streak,total_q,badges FROM progress WHERE user_id=?');
    $prog->execute(array($uid)); $p=$prog->fetch();
    respond(array('success'=>true,'name'=>$u['name'],'class_code'=>$u['class_code'],
        'joined'=>$u['created_at'],'xp'=>intval($p['xp']??0),'level'=>intval($p['level']??1),
        'streak'=>intval($p['streak']??0),'total_q'=>intval($p['total_q']??0),
        'badges'=>$p['badges']?json_decode($p['badges'],true):array()));
}

// UPDATE NAME (requires PIN verification)
if ($action==='update_name') {
    $name=isset($body['name'])?trim($body['name']):'';
    $oldPin=isset($body['old_pin'])?trim($body['old_pin']):'';
    if(strlen($name)<2) respondError('Nama minimal 2 karakter');
    if(!$oldPin) respondError('Konfirmasi PIN diperlukan');
    $pinStmt=$db->prepare('SELECT pin FROM users WHERE id=?'); $pinStmt->execute(array($uid));
    $pu=$pinStmt->fetch();
    if(!$pu||!password_verify($oldPin,$pu['pin'])) respondError('PIN salah');
    $stmt=$db->prepare('SELECT id FROM users WHERE name=? AND class_code=(SELECT class_code FROM users WHERE id=?) AND id!=?');
    $stmt->execute(array($name,$uid,$uid));
    if($stmt->fetch()) respondError('Nama sudah dipakai siswa lain di kelas ini');
    $db->prepare('UPDATE users SET name=? WHERE id=?')->execute(array($name,$uid));
    respond(array('success'=>true,'name'=>$name));
}

// CHANGE PASSWORD
if ($action==='change_password') {
    $old=isset($body['old_pin'])?trim($body['old_pin']):'';
    $new=isset($body['new_pin'])?trim($body['new_pin']):'';
    if(!$old||!$new) respondError('PIN lama dan baru wajib diisi');
    if(strlen($new)<4) respondError('PIN baru minimal 4 digit');
    if(!ctype_digit($new)) respondError('PIN hanya boleh angka');
    $stmt=$db->prepare('SELECT pin FROM users WHERE id=?'); $stmt->execute(array($uid));
    $u=$stmt->fetch();
    if(!$u||!password_verify($old,$u['pin'])) respondError('PIN lama salah');
    $db->prepare('UPDATE users SET pin=? WHERE id=?')->execute(array(password_hash($new,PASSWORD_DEFAULT),$uid));
    respond(array('success'=>true));
}

// CHANGE CLASS CODE (requires PIN)
if ($action==='change_class') {
    $code=isset($body['class_code'])?strtoupper(trim($body['class_code'])):'';
    $oldPin=isset($body['old_pin'])?trim($body['old_pin']):'';
    if(strlen($code)<3) respondError('Kode kelas minimal 3 karakter');
    if(!$oldPin) respondError('Konfirmasi PIN diperlukan');
    $pinStmt=$db->prepare('SELECT pin FROM users WHERE id=?'); $pinStmt->execute(array($uid));
    $pu=$pinStmt->fetch();
    if(!$pu||!password_verify($oldPin,$pu['pin'])) respondError('PIN salah');
    $stmt=$db->prepare('SELECT id FROM users WHERE class_code=? AND name=(SELECT name FROM users WHERE id=?)');
    $stmt->execute(array($code,$uid));
    if($stmt->fetch()) respondError('Nama kamu sudah ada di kelas '.$code.'. Hubungi guru.');
    $db->prepare('UPDATE users SET class_code=? WHERE id=?')->execute(array($code,$uid));
    respond(array('success'=>true,'class_code'=>$code));
}

respondError('Method atau action tidak dikenal');
