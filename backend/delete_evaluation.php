<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
include('dbconnect.php');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit();
}

$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;

if (!$id) {
  echo json_encode(["success" => false, "message" => "Missing evaluation ID"]);
  exit();
}

$stmt = $conn->prepare("DELETE FROM evaluations WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
  echo json_encode(["success" => true, "message" => "Evaluation deleted successfully"]);
} else {
  echo json_encode(["success" => false, "message" => "Failed to delete evaluation"]);
}

$stmt->close();
$conn->close();
?>
