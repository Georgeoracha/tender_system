<?php
// backend/logout.php
session_start();

// Destroy session completely
$_SESSION = [];
session_unset();
session_destroy();

echo json_encode([
    "success" => true,
    "message" => "Logged out successfully"
]);
?>
