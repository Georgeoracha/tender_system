<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'dbconnect.php';

// Fetch tenders from the database
$sql = "SELECT id, tender_id, title, category, budget, deadline, status, team, prequalifications FROM tenders ORDER BY deadline DESC";
$result = $conn->query($sql);

$tenders = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        // Decode JSON fields if present
        $row['team'] = $row['team'] ? json_decode($row['team'], true) : null;
        $row['prequalifications'] = $row['prequalifications'] ? json_decode($row['prequalifications'], true) : null;
        $tenders[] = $row;
    }
}

echo json_encode([
    "success" => true,
    "tenders" => $tenders
]);

$conn->close();
?>