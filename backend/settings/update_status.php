<?php
header('Content-Type: application/json');
// Allow CORS for your front-end origin(s)
$allowed = [
    'http://localhost:3000',
    'http://localhost:8080',
    'http://localhost',
    'http://192.168.100.158:8081'
];
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
if ($origin && in_array($origin, $allowed, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header("Access-Control-Allow-Credentials: true");
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../dbconnect.php';

// Read JSON body
$body = json_decode(file_get_contents('php://input'), true);
if (!$body || !isset($body['id']) || !isset($body['status'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit;
}

$id = (int)$body['id'];
$status = trim($body['status']);
$allowedStatuses = ['active', 'inactive', 'pending'];
if (!in_array($status, $allowedStatuses, true)) {
    echo json_encode(['success' => false, 'message' => 'Invalid status value']);
    exit;
}

// Update user status
$stmt = $conn->prepare("UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?");
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed']);
    exit;
}
$stmt->bind_param("si", $status, $id);
if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Status updated']);
} else {
    echo json_encode(['success' => false, 'message' => 'Update failed']);
}
$stmt->close();
$conn->close();
?>