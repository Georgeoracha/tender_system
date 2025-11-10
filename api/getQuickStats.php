<?php
include("dbconnect.php");

$sql = "SELECT * FROM quick_stats";
$result = $conn->query($sql);

$stats = [];

if ($result && $result->num_rows > 0) {
  while ($row = $result->fetch_assoc()) {
    $stats[] = $row;
  }
}

echo json_encode($stats);
$conn->close();
?>
