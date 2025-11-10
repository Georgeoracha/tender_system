<?php
include("dbconnect.php");

$data = json_decode(file_get_contents("php://input"), true);
$id = $data["id"] ?? null;

if (!$id) {
  echo json_encode(["success" => false, "message" => "Missing report ID"]);
  exit;
}

$stmt = $conn->prepare("DELETE FROM reports WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
  echo json_encode(["success" => true, "message" => "Report deleted successfully"]);
} else {
  echo json_encode(["success" => false, "message" => "Failed to delete report"]);
}

$stmt->close();
$conn->close();
?>
