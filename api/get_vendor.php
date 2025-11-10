<?php
header("Content-Type: application/json");
include('dbconnect.php');

$id = intval($_GET['id'] ?? 0);
if($id <= 0){
    echo json_encode(["success" => false, "message" => "Invalid Vendor ID"]);
    exit;
}

$stmt = $conn->prepare("SELECT id, name, category, rating, contracts, status FROM vendors WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if($result->num_rows > 0){
    $vendor = $result->fetch_assoc();
    echo json_encode(["success" => true, "vendor" => $vendor]);
} else {
    echo json_encode(["success" => false, "message" => "Vendor not found"]);
}
$stmt->close();
?>
