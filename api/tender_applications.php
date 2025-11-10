<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

include('../dbconnect.php');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);
    $tenderId = $conn->real_escape_string($input['tenderId']);
    $name = $conn->real_escape_string($input['name']);
    $email = $conn->real_escape_string($input['email']);
    $team = $conn->real_escape_string($input['team'] ?? '');

    $sql = "INSERT INTO tender_applications (tender_id, name, email, team) VALUES ('$tenderId', '$name', '$email', '$team')";
    if ($conn->query($sql)) echo json_encode(["message" => "Application submitted successfully"]);
    else { http_response_code(500); echo json_encode(["error" => $conn->error]); }
}

$conn->close();
?>
