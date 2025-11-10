<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

include('../dbconnect.php');

$result = $conn->query("SELECT submission_id AS id, tender, vendor, amount, date_submitted AS date, status, file_path FROM submissions ORDER BY id DESC");

$rows = [];
while ($row = $result->fetch_assoc()) {
    $rows[] = $row;
}

echo json_encode($rows);
?>
