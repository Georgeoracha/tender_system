<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
include("dbconnect.php");

// Ensure PHP uses correct timezone
date_default_timezone_set("Africa/Nairobi");

$data = json_decode(file_get_contents("php://input"), true);
$token = trim($data['token'] ?? '');
$newPassword = trim($data['password'] ?? '');

if (empty($token) || empty($newPassword)) {
    echo json_encode(["success" => false, "message" => "Token and password are required."]);
    exit;
}

// Verify token and expiry
$stmt = $conn->prepare("SELECT id, reset_expires FROM users WHERE reset_token = ?");
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "Invalid reset token."]);
    exit;
}

$user = $result->fetch_assoc();
$currentTime = date("Y-m-d H:i:s");

if ($currentTime > $user['reset_expires']) {
    echo json_encode(["success" => false, "message" => "Reset token has expired."]);
    exit;
}

// Update password and clear token
$hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT);
$update = $conn->prepare("UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?");
$update->bind_param("si", $hashedPassword, $user['id']);
$update->execute();

echo json_encode(["success" => true, "message" => "Password updated successfully."]);
?>
