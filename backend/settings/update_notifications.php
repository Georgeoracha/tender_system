<?php
header("Content-Type: application/json");
include("../dbconnect.php");

$data = json_decode(file_get_contents("php://input"), true);
$user_id = $data['id'];

$sql = "UPDATE users SET 
    email_notifications=?, 
    deadline_reminders=?, 
    new_submissions=?, 
    system_updates=? 
    WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("iiiii", 
    $data['email_notifications'], 
    $data['deadline_reminders'], 
    $data['new_submissions'], 
    $data['system_updates'], 
    $user_id
);

if($stmt->execute()){
    echo json_encode(["status"=>"success","message"=>"Notification settings updated"]);
}else{
    echo json_encode(["status"=>"error","message"=>"Failed to update notifications"]);
}
?>
