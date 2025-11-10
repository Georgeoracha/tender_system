<?php
// Robust JSON-only login endpoint.
// Ensures no stray HTML/BOM/error output corrupts JSON returned to the client.

@ini_set('display_errors', '0');
error_reporting(E_ALL);

// Always return JSON
header('Content-Type: application/json; charset=utf-8');

// Start output buffering to prevent accidental output (HTML, whitespace, PHP notices)
ob_start();

// Convert PHP errors to exceptions so we can return a clean JSON error
set_error_handler(function($severity, $message, $file, $line){
    throw new ErrorException($message, 0, $severity, $file, $line);
});
set_exception_handler(function($e){
    // Log server-side for debugging
    error_log("Login exception: " . $e->getMessage() . " in " . $e->getFile() . ":" . $e->getLine());
    // Clear any buffered output then respond with JSON
    if (ob_get_length()) ob_clean();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error']);
    exit;
});

try {
    // include your db connection (make sure dbconnect.php does not echo anything)
    include __DIR__ . '/dbconnect.php';

    // Read JSON body safely
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        http_response_code(400);
        if (ob_get_length()) ob_clean();
        echo json_encode(['success' => false, 'message' => 'Invalid JSON payload']);
        exit;
    }

    if (empty($data['email']) || empty($data['password'])) {
        http_response_code(400);
        if (ob_get_length()) ob_clean();
        echo json_encode(['success' => false, 'message' => 'Email and password are required.']);
        exit;
    }

    $email = trim($data['email']);
    $password = $data['password'];

    // Prepared statement to fetch user
    $stmt = $conn->prepare("SELECT id, email, password, name, role, status, profile_picture, full_name, phone, department FROM users WHERE email = ? LIMIT 1");
    if (!$stmt) throw new Exception('Database prepare failed');
    $stmt->bind_param('s', $email);
    $stmt->execute();
    $res = $stmt->get_result();

    if ($res->num_rows !== 1) {
        if (ob_get_length()) ob_clean();
        echo json_encode(['success' => false, 'message' => 'No user found with that email.']);
        exit;
    }

    $user = $res->fetch_assoc();
    $stmt->close();

    // Verify password (assumes hashed password)
    if (!password_verify($password, $user['password'])) {
        if (ob_get_length()) ob_clean();
        echo json_encode(['success' => false, 'message' => 'Invalid password.']);
        exit;
    }

    // Optional: enforce account status
    if (isset($user['status']) && $user['status'] !== 'active') {
        if (ob_get_length()) ob_clean();
        echo json_encode(['success' => false, 'message' => 'Account not active. Contact admin.']);
        exit;
    }

    // Remove sensitive fields before returning
    unset($user['password']);

    // Successful response
    if (ob_get_length()) ob_clean();
    echo json_encode(['success' => true, 'message' => 'Login successful', 'user' => $user]);
    $conn->close();
    exit;
} catch (Throwable $t) {
    // Exception handler above will handle response; rethrow to trigger it
    throw $t;
}
?>
