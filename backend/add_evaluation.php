<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

include('dbconnect.php');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Read JSON data from frontend
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "No data received"]);
    exit();
}

$tender = $data["tender"] ?? '';
$vendor = $data["vendor"] ?? '';
$technical = intval($data["technical"] ?? 0);
$financial = intval($data["financial"] ?? 0);
$compliance = intval($data["compliance"] ?? 0);
$overall = intval(($technical + $financial + $compliance) / 3);

if (empty($tender) || empty($vendor)) {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit();
}

// Insert into DB
$stmt = $conn->prepare("INSERT INTO evaluations (tender, vendor, technical, financial, compliance, overall) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssiiii", $tender, $vendor, $technical, $financial, $compliance, $overall);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Evaluation added successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to insert evaluation"]);
}

$stmt->close();
$conn->close();
?>
