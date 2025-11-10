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

$id = $data["id"] ?? null;
$tender = $data["tender"] ?? '';
$vendor = $data["vendor"] ?? '';
$technical = intval($data["technical"] ?? 0);
$financial = intval($data["financial"] ?? 0);
$compliance = intval($data["compliance"] ?? 0);
$overall = intval(($technical + $financial + $compliance) / 3);

if (!$id) {
  echo json_encode(["success" => false, "message" => "Missing evaluation ID"]);
  exit();
}

$stmt = $conn->prepare("UPDATE evaluations SET tender=?, vendor=?, technical=?, financial=?, compliance=?, overall=? WHERE id=?");
$stmt->bind_param("ssiiiii", $tender, $vendor, $technical, $financial, $compliance, $overall, $id);

if ($stmt->execute()) {
  echo json_encode(["success" => true, "message" => "Evaluation updated successfully"]);
} else {
  echo json_encode(["success" => false, "message" => "Failed to update evaluation"]);
}

$stmt->close();
$conn->close();
?>
