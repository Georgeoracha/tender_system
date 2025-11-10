<?php
header("Content-Type: application/json");
include("../dbconnect.php");

$user_id = $_GET['id'] ?? 1; // Example: static user id

$sql = "SELECT id, full_name, email, phone, department,
        email_notifications, deadline_reminders, new_submissions, system_updates
        FROM users WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode(["status"=>"success", "data"=>$row]);
} else {
    echo json_encode(["status"=>"error", "message"=>"User not found"]);
}

$stmt->close();
$conn->close();
?>
