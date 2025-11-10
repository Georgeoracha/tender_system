<?php
include('dbconnect.php');
header("Content-Type: application/json");

$today = date('Y-m-d');

$total = (int)($conn->query("SELECT COUNT(*) AS c FROM visitors WHERE DATE(time)='$today'")->fetch_assoc()['c'] ?? 0);
$ongoing = (int)($conn->query("SELECT COUNT(*) AS c FROM visitors WHERE DATE(time)='$today' AND status='Ongoing'")->fetch_assoc()['c'] ?? 0);
$closed = (int)($conn->query("SELECT COUNT(*) AS c FROM visitors WHERE DATE(time)='$today' AND status='Closed'")->fetch_assoc()['c'] ?? 0);
$unresponsive = (int)($conn->query("SELECT COUNT(*) AS c FROM visitors WHERE DATE(time)='$today' AND status='Unresponsive'")->fetch_assoc()['c'] ?? 0);
$onhold = (int)($conn->query("SELECT COUNT(*) AS c FROM visitors WHERE DATE(time)='$today' AND status='On Hold'")->fetch_assoc()['c'] ?? 0);

echo json_encode([
    "total" => $total,
    "ongoing" => $ongoing,
    "closed" => $closed,
    "unresponsive" => $unresponsive,
    "on_hold" => $onhold
]);

$conn->close();
?>
