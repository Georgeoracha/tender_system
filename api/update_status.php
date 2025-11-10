<?php
include('dbconnect.php');
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['id']) || !isset($data['status'])) {
    echo json_encode(["success" => false, "error" => "Invalid request"]);
    exit;
}

$id = $data['id'];
$status = $data['status'];

// Allow the 4 custom statuses
$valid_statuses = ['Ongoing', 'Closed', 'Unresponsive', 'On Hold'];

if (!in_array($status, $valid_statuses)) {
    echo json_encode(["success" => false, "error" => "Invalid status value"]);
    exit;
}

$query = "UPDATE visitors SET status = ? WHERE id = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("si", $status, $id);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Visitor status updated successfully"]);
} else {
    echo json_encode(["success" => false, "error" => "Database update failed"]);
}
