<?php
header("Content-Type: application/json");
include("../dbconnect.php");

$data = json_decode(file_get_contents("php://input"), true);
if (!isset($data['id'])) {
    echo json_encode(["status"=>"error","message"=>"User ID missing"]); exit;
}

$sql = "UPDATE users SET full_name=?, email=?, phone=?, department=? WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ssssi", $data['full_name'], $data['email'], $data['phone'], $data['department'], $data['id']);

if($stmt->execute()){
    echo json_encode(["status"=>"success","message"=>"Profile updated successfully"]);
} else {
    echo json_encode(["status"=>"error","message"=>"Failed to update profile"]);
}

$stmt->close();
$conn->close();
?>
