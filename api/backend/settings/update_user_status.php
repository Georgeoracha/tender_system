<?php
// update_user_status.php
// Fix: ensure CORS headers sent immediately, no parse errors, robust validation and prepared statements.
// Returns JSON: { success: bool, message: string, user?: {...} }

header('Content-Type: application/json; charset=utf-8');

// --- CORS (dev only) ---
// Send CORS headers for preflight and actual requests so browser preflight succeeds.
// If you use a same-origin proxy (__vite__ / Apache vhost) remove these for production.
if (isset($_SERVER['HTTP_ORIGIN'])) {
    // You can replace '*' with a specific origin or reflect $_SERVER['HTTP_ORIGIN'] for dev.
    header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
    header('Access-Control-Allow-Credentials: true');
} else {
    header("Access-Control-Allow-Origin: *");
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // Preflight response
    http_response_code(204);
    exit;
}

// Read JSON input (fall back to form POST)
$raw = file_get_contents('php://input');
$input = json_decode($raw, true);
if (!is_array($input)) {
    $input = $_POST ?? [];
}

$id = isset($input['id']) ? intval($input['id']) : 0;
$status = isset($input['status']) ? trim($input['status']) : '';

// Validate
$allowed = ['active', 'inactive', 'pending'];
if ($id <= 0 || !in_array($status, $allowed, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid id or status.']);
    exit;
}

// DB config - set to your environment
$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'tender_horizon_suite'; // change to 'tender_horizon' if that's your DB

$mysqli = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($mysqli->connect_errno) {
    error_log("DB connect error: " . $mysqli->connect_error);
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database connection failed']);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Ensure user exists
$stmt = $mysqli->prepare("SELECT id FROM users WHERE id = ?");
if (!$stmt) {
    error_log("Prepare failed: " . $mysqli->error);
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error']);
    $mysqli->close();
    exit;
}
$stmt->bind_param('i', $id);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows === 0) {
    $stmt->close();
    $mysqli->close();
    http_response_code(404);
    echo json_encode(['success' => false, 'error' => 'User not found']);
    exit;
}
$stmt->close();

// Update status
$update = $mysqli->prepare("UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?");
if (!$update) {
    error_log("Prepare update failed: " . $mysqli->error);
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error']);
    $mysqli->close();
    exit;
}
$update->bind_param('si', $status, $id);
if (!$update->execute()) {
    error_log("Execute update failed: " . $update->error);
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to update status']);
    $update->close();
    $mysqli->close();
    exit;
}
$update->close();

// Return updated user row
$stmt2 = $mysqli->prepare("SELECT id, email, COALESCE(full_name, name) AS full_name, role, status FROM users WHERE id = ?");
$userRes = null;
if ($stmt2) {
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $userRes = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
}

$mysqli->close();

echo json_encode(['success' => true, 'message' => 'Status updated', 'user' => $userRes]);
exit;
?>