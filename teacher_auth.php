<?php
require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$body   = json_decode(file_get_contents('php://input'), true);
if (!$body) $body = array();

function makeTeacherToken($tid) {
    $p = 'T|'.$tid.'|'.time();
    return base64_encode($p.'|'.hash_hmac('sha256',$p,SECRET_KEY));
}
function verifyTeacherToken($token) {
    $d = base64_decode($token); if(!$d) return null;
    $pts = explode('|',$d); if(count($pts)!==4||$pts[0]!=='T') return null;
    list($pfx,$tid,$ts,$sig) = $pts;
    $p = $pfx.'|'.$tid.'|'.$ts;
    if(!hash_equals(hash_hmac('sha256',$p,SECRET_KEY),$sig)) return null;
    if(time()-intval($ts)>86400*30) return null;
    return intval($tid);
}
function getTeacher() {
    $h = getallheaders();
    $auth = isset($h['Authorization'])?$h['Authorization']:'';
    if(!$auth) respondError('Token tidak ada',401);
    $id = verifyTeacherToken(str_replace('Bearer ','',$auth));
    if(!$id) respondError('Token tidak valid',401);
    return $id;
}
function getClasses($db,$tid) {
    $s=$db->prepare('SELECT class_code,class_name,created_at FROM teacher_classes WHERE teacher_id=? ORDER BY created_at ASC');
    $s->execute(array($tid)); return $s->fetchAll();
}

// REGISTER
if($action==='register'){
    $name=isset($body['name'])?trim($body['name']):'';
    $email=isset($body['email'])?strtolower(trim($body['email'])):'';
    $pin=isset($body['pin'])?trim($body['pin']):'';
    if(strlen($name)<2) respondError('Nama minimal 2 karakter');
    if(!filter_var($email,FILTER_VALIDATE_EMAIL)) respondError('Format email tidak valid');
    if(strlen($pin)<4) respondError('PIN minimal 4 digit');
    if(!ctype_digit($pin)) respondError('PIN hanya boleh angka');
    $db=getDB();
    $chk=$db->prepare('SELECT id FROM teachers WHERE email=?'); $chk->execute(array($email));
    if($chk->fetch()) respondError('Email sudah terdaftar');
    $db->prepare('INSERT INTO teachers(name,email,pin)VALUES(?,?,?)')->execute(array($name,$email,password_hash($pin,PASSWORD_DEFAULT)));
    $id=intval($db->lastInsertId());
    respond(array('success'=>true,'token'=>makeTeacherToken($id),'teacher_id'=>$id,'name'=>$name,'email'=>$email,'classes'=>array()));
}

// LOGIN
if($action==='login'){
    $email=isset($body['email'])?strtolower(trim($body['email'])):'';
    $pin=isset($body['pin'])?trim($body['pin']):'';
    if(!$email||!$pin) respondError('Email dan PIN wajib diisi');
    $db=getDB();
    $stmt=$db->prepare('SELECT id,name,email,pin FROM teachers WHERE email=?'); $stmt->execute(array($email));
    $t=$stmt->fetch();
    if(!$t||!password_verify($pin,$t['pin'])) respondError('Email atau PIN salah');
    $id=intval($t['id']);
    respond(array('success'=>true,'token'=>makeTeacherToken($id),'teacher_id'=>$id,'name'=>$t['name'],'email'=>$t['email'],'classes'=>getClasses($db,$id)));
}

// PROFILE
if($action==='profile'){
    $id=getTeacher(); $db=getDB();
    $stmt=$db->prepare('SELECT id,name,email,created_at FROM teachers WHERE id=?'); $stmt->execute(array($id));
    $t=$stmt->fetch(); if(!$t) respondError('Tidak ditemukan',404);
    $cls=getClasses($db,$id);
    $summary=array();
    foreach($cls as $c){
        $cnt=$db->prepare('SELECT COUNT(*) as n FROM users WHERE class_code=?'); $cnt->execute(array($c['class_code']));
        $r=$cnt->fetch();
        $summary[]=array('class_code'=>$c['class_code'],'class_name'=>$c['class_name'],'created_at'=>$c['created_at'],'total_students'=>intval($r['n']));
    }
    respond(array('success'=>true,'id'=>intval($t['id']),'name'=>$t['name'],'email'=>$t['email'],'joined'=>$t['created_at'],'classes'=>$summary));
}

// UPDATE PROFILE
if($action==='update_profile'){
    $id=getTeacher();
    $name=isset($body['name'])?trim($body['name']):'';
    $email=isset($body['email'])?strtolower(trim($body['email'])):'';
    if(strlen($name)<2) respondError('Nama minimal 2 karakter');
    if(!filter_var($email,FILTER_VALIDATE_EMAIL)) respondError('Format email tidak valid');
    $db=getDB();
    $chk=$db->prepare('SELECT id FROM teachers WHERE email=? AND id!=?'); $chk->execute(array($email,$id));
    if($chk->fetch()) respondError('Email sudah dipakai akun lain');
    $db->prepare('UPDATE teachers SET name=?,email=? WHERE id=?')->execute(array($name,$email,$id));
    respond(array('success'=>true,'name'=>$name,'email'=>$email));
}

// CHANGE PASSWORD
if($action==='change_password'){
    $id=getTeacher();
    $old=isset($body['old_pin'])?trim($body['old_pin']):'';
    $new=isset($body['new_pin'])?trim($body['new_pin']):'';
    if(!$old||!$new) respondError('PIN lama dan baru wajib diisi');
    if(strlen($new)<4) respondError('PIN baru minimal 4 digit');
    if(!ctype_digit($new)) respondError('PIN hanya boleh angka');
    $db=getDB();
    $stmt=$db->prepare('SELECT pin FROM teachers WHERE id=?'); $stmt->execute(array($id));
    $t=$stmt->fetch();
    if(!$t||!password_verify($old,$t['pin'])) respondError('PIN lama salah');
    $db->prepare('UPDATE teachers SET pin=? WHERE id=?')->execute(array(password_hash($new,PASSWORD_DEFAULT),$id));
    respond(array('success'=>true));
}

// ADD CLASS
if($action==='add_class'){
    $id=getTeacher();
    $code=isset($body['class_code'])?strtoupper(trim($body['class_code'])):'';
    $cname=isset($body['class_name'])?trim($body['class_name']):null;
    if(strlen($code)<3) respondError('Kode kelas minimal 3 karakter');
    if(!preg_match('/^[A-Z0-9]+$/',$code)) respondError('Kode kelas hanya huruf kapital dan angka');
    $db=getDB();
    $chk=$db->prepare('SELECT teacher_id FROM teacher_classes WHERE class_code=?'); $chk->execute(array($code));
    $ex=$chk->fetch();
    if($ex&&intval($ex['teacher_id'])!==$id) respondError('Kode sudah dipakai guru lain');
    if($ex&&intval($ex['teacher_id'])===$id) respondError('Kode sudah ada di daftarmu');
    $db->prepare('INSERT INTO teacher_classes(teacher_id,class_code,class_name)VALUES(?,?,?)')->execute(array($id,$code,$cname));
    respond(array('success'=>true,'class_code'=>$code,'class_name'=>$cname));
}

// DELETE CLASS
if($action==='delete_class'){
    $id=getTeacher();
    $code=isset($body['class_code'])?strtoupper(trim($body['class_code'])):'';
    if(!$code) respondError('class_code wajib');
    $db=getDB();
    $db->prepare('DELETE FROM teacher_classes WHERE class_code=? AND teacher_id=?')->execute(array($code,$id));
    respond(array('success'=>true));
}

respondError('Action tidak dikenal');
