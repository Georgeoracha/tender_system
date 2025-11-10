<?php
header('Content-Type: application/json');
include('dbconnect.php'); // your DB connection

// Get the JSON POST data
$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['id'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid input.']);
    exit;
}

$id = intval($data['id']);
$name = mysqli_real_escape_string($conn, $data['name'] ?? '');
$category = mysqli_real_escape_string($conn, $data['category'] ?? '');
$rating = floatval($data['rating'] ?? 0);
$contracts = intval($data['contracts'] ?? 0);
$status = mysqli_real_escape_string($conn, $data['status'] ?? 'Active');
$phone = mysqli_real_escape_string($conn, $data['phone'] ?? '');
$email = mysqli_real_escape_string($conn, $data['email'] ?? '');
$location = mysqli_real_escape_string($conn, $data['location'] ?? '');

if (empty($name) || empty($category)) {
    echo json_encode(['success' => false, 'message' => 'Name and Category are required.']);
    exit;
}

// Update vendor
$sql = "UPDATE vendors SET 
    name='$name', category='$category', rating=$rating, contracts=$contracts,
    status='$status', phone='$phone', email='$email', location='$location'
    WHERE id=$id";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true, 'message' => 'Vendor updated successfully.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . mysqli_error($conn)]);
}
?>
