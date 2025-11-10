<?php
header('Content-Type: application/json');
include('dbconnect.php'); // your DB connection

$id = intval($_GET['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid vendor ID.']);
    exit;
}

$sql = "DELETE FROM vendors WHERE id=$id";

if (mysqli_query($conn, $sql)) {
    echo json_encode(['success' => true, 'message' => 'Vendor deleted successfully.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . mysqli_error($conn)]);
}
?>
