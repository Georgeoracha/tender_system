<?php
// get_users.php
// Returns all users from `users` table as JSON.
// Adjust DB credentials below to match your environment.

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=utf-8");

// DB config - change for your environment
$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'tender_horizon'; // set your DB name

$mysqli = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'DB connection failed: ' . $mysqli->connect_error]);
    exit;
}

$sql = "SELECT id, email, COALESCE(full_name, name) AS full_name, role, profile_picture, COALESCE(phone, phone_number) AS phone, status, email_notifications, deadline_reminders, new_submissions, system_updates, department FROM users ORDER BY full_name ASC, id ASC";
$res = $mysqli->query($sql);
if (!$res) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Query failed: ' . $mysqli->error]);
    $mysqli->close();
    exit;
}

$users = [];
while ($row = $res->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode(['success' => true, 'users' => $users]);
$mysqli->close();