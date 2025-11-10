<?php
include("dbconnect.php");

$sql = "SELECT * FROM reports ORDER BY id DESC";
$result = $conn->query($sql);

$reports = [];

if ($result && $result->num_rows > 0) {
  while ($row = $result->fetch_assoc()) {
    $reports[] = $row;
  }
}

echo json_encode($reports);
$conn->close();
?>
