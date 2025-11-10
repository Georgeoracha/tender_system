<?php
header('Content-Type: application/json');
include('../dbconnect.php');

$id = $_POST['id'];
$status = $_POST['status'];

$stmt = $conn->prepare("UPDATE submissions SET status=? WHERE id=?");
$stmt->bind_param("si", $status, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Status updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update"]);
}

$stmt->close();
$conn->close();
?>
