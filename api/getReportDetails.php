<?php
header("Content-Type: application/json");
include('dbconnect.php');

if (!isset($_GET['id'])) {
    echo json_encode(["error" => "Report ID is required"]);
    exit;
}

$reportId = intval($_GET['id']);

// Prepare query
$stmt = $conn->prepare("SELECT * FROM reports WHERE id = ?");
$stmt->bind_param("i", $reportId);
$stmt->execute();
$result = $stmt->get_result();
$report = $result->fetch_assoc();

if ($report) {
    echo json_encode($report);
} else {
    echo json_encode(["error" => "Report not found"]);
}

$conn->close();
?>
