<?php
// ====================
// Debug + CORS Headers
// ====================
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Log all errors
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

// ====================
// Database connection
// ====================
$host = "localhost";
$user = "root";
$pass = "";
$db = "tender_horizon"; // <--- change if different

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    echo json_encode(["error" => "Database connection failed: " . $conn->connect_error]);
    exit;
}

// ====================
// GET - Fetch all submissions
// ====================
if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $result = $conn->query("SELECT * FROM submissions ORDER BY id DESC");
    if (!$result) {
        echo json_encode(["error" => "SQL error: " . $conn->error]);
        exit;
    }

    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }
    echo json_encode($rows);
    exit;
}

// ====================
// POST - Handle file upload
// ====================
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    // Validate POST
    $tender_name = $_POST["tender_name"] ?? null;
    $vendor_name = $_POST["vendor_name"] ?? null;
    $amount = $_POST["amount"] ?? null;
    $status = "Under Review";

    if (!$tender_name || !$vendor_name || !$amount) {
        echo json_encode(["error" => "Missing required fields."]);
        exit;
    }

    if (!isset($_FILES["file"])) {
        echo json_encode(["error" => "No file uploaded."]);
        exit;
    }

    // Upload directory
    $uploadDir = "../backend/uploads/";
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    // Save file
    $fileName = time() . "_" . basename($_FILES["file"]["name"]);
    $targetFile = $uploadDir . $fileName;

    if (!move_uploaded_file($_FILES["file"]["tmp_name"], $targetFile)) {
        echo json_encode(["error" => "Failed to move uploaded file."]);
        exit;
    }

    // Insert into DB
    $filePathForDB = "uploads/" . $fileName;
    $stmt = $conn->prepare("INSERT INTO submissions (tender_name, vendor_name, amount, status, submission_date, file_path) VALUES (?, ?, ?, ?, NOW(), ?)");
    if (!$stmt) {
        echo json_encode(["error" => "SQL prepare failed: " . $conn->error]);
        exit;
    }

    $stmt->bind_param("ssdss", $tender_name, $vendor_name, $amount, $status, $filePathForDB);

    if ($stmt->execute()) {
        echo json_encode(["message" => "Submission uploaded successfully"]);
    } else {
        echo json_encode(["error" => "Database error: " . $conn->error]);
    }

    $stmt->close();
    $conn->close();
    exit;
}

// Default catch
echo json_encode(["error" => "Invalid request method"]);
