<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit; // for CORS preflight
}

require_once 'dbconnect.php';

// Read JSON body
$body = json_decode(file_get_contents('php://input'), true);
if (!$body) {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit;
}

$name = isset($body['name']) ? trim($body['name']) : '';
$email = isset($body['email']) ? trim($body['email']) : '';
$password = isset($body['password']) ? $body['password'] : '';
$phone = isset($body['phone']) ? trim($body['phone']) : '';

// Basic validation
if (empty($email) || empty($password) || empty($name)) {
    echo json_encode(['success' => false, 'message' => 'Name, email and password are required']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}

// Check existing user
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    $stmt->close();
    echo json_encode(['success' => false, 'message' => 'An account with that email already exists']);
    exit;
}
$stmt->close();

// Hash password
$hash = password_hash($password, PASSWORD_DEFAULT);

// Insert user as pending (requires admin approval)
$defaultStatus = 'pending';
$role = 'user';
$now = date('Y-m-d H:i:s');

$insert = $conn->prepare("INSERT INTO users (email, password, name, role, phone, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
$insert->bind_param("ssssssss", $email, $hash, $name, $role, $phone, $defaultStatus, $now, $now);

if ($insert->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful. Account pending admin approval.'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Registration failed. Please try again.'
    ]);
}
$insert->close();
$conn->close();
?>