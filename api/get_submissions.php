<?php
header('Content-Type: application/json');
include('../dbconnect.php');

$sql = "SELECT * FROM submissions ORDER BY id DESC";
$result = $conn->query($sql);

$submissions = [];
while ($row = $result->fetch_assoc()) {
  $submissions[] = $row;
}

echo json_encode($submissions);
$conn->close();
?>
