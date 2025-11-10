<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
require_once 'dbconnect.php';

// Active Tenders
$activeTenders = $conn->query("SELECT COUNT(*) AS count FROM tenders WHERE status = 'Open'")->fetch_assoc()['count'];

// Total Vendors
$totalVendors = $conn->query("SELECT COUNT(*) AS count FROM vendors")->fetch_assoc()['count'];

// Submissions
$totalSubmissions = $conn->query("SELECT COUNT(*) AS count FROM submissions")->fetch_assoc()['count'];

// Pending Reviews
$pendingReviews = $conn->query("SELECT COUNT(*) AS count FROM submissions WHERE status = 'Under Review'")->fetch_assoc()['count'];

echo json_encode([
    "activeTenders" => $activeTenders,
    "totalVendors" => $totalVendors,
    "submissions" => $totalSubmissions,
    "pendingReviews" => $pendingReviews
]);
$conn->close();
?>