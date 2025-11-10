<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

include('../dbconnect.php');

if (!isset($_POST['submission_id'])) {
    die("Missing submission_id");
}

$submission_id = $_POST['submission_id'];

// Get file path to delete file
$result = $conn->prepare("SELECT file_path FROM submissions WHERE submission_id = ?");
$result->bind_param("s", $submission_id);
$result->execute();
$res = $result->get_result();
if ($res->num_rows > 0) {
    $row = $res->fetch_assoc();
    $filePath = str_replace("http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/", "../../", $row['file_path']);
    if (file_exists($filePath)) unlink($filePath);
}

// Delete record
$stmt = $conn->prepare("DELETE FROM submissions WHERE submission_id = ?");
$stmt->bind_param("s", $submission_id);
if ($stmt->execute()) {
    echo "Submission deleted successfully";
} else {
    echo "Error deleting submission: " . $conn->error;
}
?>
