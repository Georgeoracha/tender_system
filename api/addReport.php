<?php
include("dbconnect.php");

$title = $_POST["title"] ?? '';
$description = $_POST["description"] ?? '';
$type = $_POST["type"] ?? '';
$report_date = $_POST["report_date"] ?? '';

if (empty($title) || empty($description) || empty($type) || empty($report_date)) {
  echo json_encode(["success" => false, "message" => "All fields are required"]);
  exit;
}

$stmt = $conn->prepare("INSERT INTO reports (title, description, type, report_date) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $title, $description, $type, $report_date);

if ($stmt->execute()) {
  $newId = $conn->insert_id;
  $newReport = [
    "id" => $newId,
    "title" => $title,
    "description" => $description,
    "type" => $type,
    "report_date" => $report_date
  ];
  echo json_encode(["success" => true, "report" => $newReport]);
} else {
  echo json_encode(["success" => false, "message" => "Failed to add report"]);
}

$stmt->close();
$conn->close();
?>
