<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
include('dbconnect.php');

$sql = "SELECT * FROM evaluations";
$result = $conn->query($sql);

$evaluations = [];

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $evaluations[] = $row;
    }
    echo json_encode(["success" => true, "data" => $evaluations]);
} else {
    echo json_encode(["success" => false, "message" => "No evaluations found."]);
}

$conn->close();
?>
