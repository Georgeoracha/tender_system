<?php
// get_visitors.php
// Returns all rows from `visitors` table as JSON.
// Database explicitly set to 'tender_horizon' for this installation, with a safe fallback search.

header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = ''; // XAMPP default. Change if you use a password.
$DB_NAME = 'tender_horizon'; // <-- explicit DB name provided by user
$DB_CANDIDATES = [
    $DB_NAME,
    'tender_horizon_suite_main',
    'tender_horizon_db',
    'tender_horizon_suite',
    'database'
];

$mysqli = @new mysqli($DB_HOST, $DB_USER, $DB_PASS);
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'Unable to connect to MySQL: ' . $mysqli->connect_error]);
    exit;
}

// ensure proper charset
$mysqli->set_charset('utf8mb4');

$selectedDb = null;

// Try explicit database first
if (@$mysqli->select_db($DB_NAME)) {
    $selectedDb = $DB_NAME;
} else {
    // Try candidate list
    foreach ($DB_CANDIDATES as $candidate) {
        if ($candidate === '') continue;
        if (@$mysqli->select_db($candidate)) {
            $selectedDb = $candidate;
            break;
        }
    }

    // If still not found, search databases for table 'visitors'
    if (!$selectedDb) {
        $res = $mysqli->query("SHOW DATABASES");
        if ($res) {
            while ($row = $res->fetch_row()) {
                $dbName = $row[0];
                if (@$mysqli->select_db($dbName)) {
                    $check = $mysqli->query("SHOW TABLES LIKE 'visitors'");
                    if ($check && $check->num_rows > 0) {
                        $selectedDb = $dbName;
                        break;
                    }
                }
            }
        }
    }
}

if (!$selectedDb) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not locate database containing table `visitors`. Please verify database name and credentials.']);
    $mysqli->close();
    exit;
}

// Query visitors (return all rows)
$sql = "SELECT id, name, company, purpose, contact_number, DATE_FORMAT(`time`, '%Y-%m-%d %H:%i:%s') as `time`, status
        FROM `visitors`
        ORDER BY `time` DESC";

if ($result = $mysqli->query($sql)) {
    $rows = [];
    while ($r = $result->fetch_assoc()) {
        $rows[] = $r;
    }
    echo json_encode($rows);
    $result->free();
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Query failed: ' . $mysqli->error]);
}

$mysqli->close();
