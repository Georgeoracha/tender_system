<?php
header("Content-Type: application/json");
include("../dbconnect.php");

$data = json_decode(file_get_contents("php://input"), true);
$user_id = $data['id'];
$current_password = $data['current_password'];
$new_password = $data['new_password'];

$sql = "SELECT password FROM users WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i",$user_id);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if(!$user || !password_verify($current_password, $user['password'])){
    echo json_encode(["status"=>"error","message"=>"Current password is incorrect"]); exit;
}

$new_hashed = password_hash($new_password, PASSWORD_BCRYPT);
$update_sql = "UPDATE users SET password=? WHERE id=?";
$update_stmt = $conn->prepare($update_sql);
$update_stmt->bind_param("si",$new_hashed,$user_id);

if($update_stmt->execute()){
    echo json_encode(["status"=>"success","message"=>"Password updated successfully"]);
}else{
    echo json_encode(["status"=>"error","message"=>"Failed to update password"]);
}
?>
