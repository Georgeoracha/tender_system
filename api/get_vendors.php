<?php
header('Content-Type: application/json');
include('dbconnect.php'); // your DB connection

// Get query parameters
$search = mysqli_real_escape_string($conn, $_GET['search'] ?? '');
$status = mysqli_real_escape_string($conn, $_GET['status'] ?? '');
$sort = mysqli_real_escape_string($conn, $_GET['sort'] ?? ''); // optional: rating/contracts
$order = strtoupper($_GET['order'] ?? 'DESC'); // optional: ASC/DESC

// Build base SQL
$sql = "SELECT * FROM vendors WHERE 1=1";

// Add search filter
if (!empty($search)) {
    $sql .= " AND (name LIKE '%$search%' OR category LIKE '%$search%' OR location LIKE '%$search%')";
}

// Add status filter
if (!empty($status)) {
    $sql .= " AND status='$status'";
}

// Add sorting
$allowedSort = ['rating', 'contracts'];
if (in_array($sort, $allowedSort)) {
    $order = ($order === 'ASC') ? 'ASC' : 'DESC';
    $sql .= " ORDER BY $sort $order";
} else {
    $sql .= " ORDER BY id DESC";
}

$result = mysqli_query($conn, $sql);

if (!$result) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . mysqli_error($conn)]);
    exit;
}

$vendors = [];
while ($row = mysqli_fetch_assoc($result)) {
    $vendors[] = $row;
}

echo json_encode(['success' => true, 'vendors' => $vendors]);
?>
