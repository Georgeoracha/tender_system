<?php
// get_notifications.php
// Returns notification settings for a given user id: ?id=123
// Adjust DB config to your environment.

header('Content-Type: application/json; charset=utf-8');

try {
    // Read and validate user id
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Missing or invalid user id.']);
        exit;
    }

    // DB config - EDIT these to match your environment
    $DB_HOST = '127.0.0.1';
    $DB_USER = 'root';
    $DB_PASS = '';
    $DB_NAME = 'tender_horizon_suite';

    $mysqli = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
    if ($mysqli->connect_errno) {
        http_response_code(500);
        error_log("DB connect error: " . $mysqli->connect_error);
        echo json_encode(['success' => false, 'error' => 'Database connection failed']);
        exit;
    }
    $mysqli->set_charset('utf8mb4');

    $stmt = $mysqli->prepare("SELECT email_notifications, deadline_reminders, new_submissions, system_updates FROM user_notifications WHERE user_id = ?");
    if (!$stmt) {
        http_response_code(500);
        error_log("Prepare failed: " . $mysqli->error);
        echo json_encode(['success' => false, 'error' => 'Server error']);
        $mysqli->close();
        exit;
    }
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $res = $stmt->get_result();

    if ($row = $res->fetch_assoc()) {
        // ensure numeric booleans returned as 0/1
        $out = [
            'email_notifications' => (int)$row['email_notifications'],
            'deadline_reminders'  => (int)$row['deadline_reminders'],
            'new_submissions'     => (int)$row['new_submissions'],
            'system_updates'      => (int)$row['system_updates'],
        ];
    } else {
        // No row -> default values (matching your table defaults)
        $out = [
            'email_notifications' => 1,
            'deadline_reminders'  => 1,
            'new_submissions'     => 1,
            'system_updates'      => 1,
        ];
    }

    $stmt->close();
    $mysqli->close();

    echo json_encode(['success' => true, 'notifications' => $out]);
    exit;
} catch (Throwable $t) {
    http_response_code(500);
    error_log("get_notifications error: " . $t->getMessage());
    echo json_encode(['success' => false, 'error' => 'Server error']);
    exit;
}
?>