<?php
include('dbconnect.php');
header("Content-Type: application/json");

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['name']) || !isset($data['purpose'])) {
    echo json_encode(["success" => false, "error" => "Missing required fields"]);
    exit;
}

$name = $conn->real_escape_string($data['name']);
$company = $conn->real_escape_string($data['company'] ?? '');
$purpose = $conn->real_escape_string($data['purpose']);
$contact = $conn->real_escape_string($data['contact'] ?? '');

// Explicitly set status to Ongoing
$sql = "INSERT INTO visitors (name, company, purpose, contact_number, status) 
        VALUES ('$name', '$company', '$purpose', '$contact', 'Ongoing')";

if ($conn->query($sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Visitor checked in successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "error" => "Database error: " . $conn->error
    ]);
}

$conn->close();
?>
