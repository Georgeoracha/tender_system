<?php
// get_recent_tenders.php
// Returns rows from recent_tenders table as JSON.

header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'tender_horizon';

$mysqli = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed: ' . $mysqli->connect_error]);
    exit;
}
$mysqli->set_charset('utf8mb4');

$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 200;

$sql = "SELECT id, title, url, source, category, country, snippet, DATE_FORMAT(published_at, '%Y-%m-%d %H:%i:%s') as published_at, DATE_FORMAT(fetched_at, '%Y-%m-%d %H:%i:%s') as fetched_at
        FROM recent_tenders
        ORDER BY COALESCE(published_at, fetched_at) DESC
        LIMIT ?";

$stmt = $mysqli->prepare($sql);
$stmt->bind_param('i', $limit);
$stmt->execute();
$res = $stmt->get_result();
$rows = [];
while ($r = $res->fetch_assoc()) $rows[] = $r;

echo json_encode($rows);

$stmt->close();
$mysqli->close();