<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

include('dbconnect.php');

$data = json_decode(file_get_contents("php://input"), true);

$name = trim($data['name'] ?? '');
$category = trim($data['category'] ?? '');
$rating = isset($data['rating']) ? floatval($data['rating']) : 0;
$contracts = isset($data['contracts']) ? intval($data['contracts']) : 0;
$status = $data['status'] ?? 'Pending';
$phone = trim($data['phone'] ?? '');
$email = trim($data['email'] ?? '');
$location = trim($data['location'] ?? '');

// Basic required fields check
if(empty($name) || empty($category)){
    echo json_encode(["success" => false, "message" => "Name and Category are required"]);
    exit;
}

// Validate email
if(!empty($email) && !filter_var($email, FILTER_VALIDATE_EMAIL)){
    echo json_encode(["success" => false, "message" => "Invalid email address"]);
    exit;
}

// Validate phone (allow numbers, +, -, spaces, 7-15 chars)
if(!empty($phone) && !preg_match("/^[0-9+\-\s]{7,15}$/", $phone)){
    echo json_encode(["success" => false, "message" => "Invalid phone number"]);
    exit;
}

// Check for duplicate vendor by name or email
$stmt = $conn->prepare("SELECT id FROM vendors WHERE name = ? OR email = ?");
$stmt->bind_param("ss", $name, $email);
$stmt->execute();
$result = $stmt->get_result();
if($result->num_rows > 0){
    echo json_encode(["success" => false, "message" => "Vendor with this name or email already exists"]);
    exit;
}
$stmt->close();

// Insert vendor
$stmt = $conn->prepare("
    INSERT INTO vendors (name, category, rating, contracts, status, phone, email, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
");
$stmt->bind_param("ssdisiss", $name, $category, $rating, $contracts, $status, $phone, $email, $location);

if($stmt->execute()){
    echo json_encode(["success" => true, "message" => "Vendor added successfully"]);
} else {
    echo json_encode(["success" => false, "message" => $stmt->error]);
}

$stmt->close();
?>
