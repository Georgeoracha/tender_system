<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

include('../dbconnect.php');

$tender = $_POST['tender'];
$vendor = $_POST['vendor'];
$amount = $_POST['amount'];
$status = $_POST['status'];
$date = date('Y-m-d');
$submission_id = uniqid('SUB-');

// Handle file upload
if (!empty($_FILES['file']['name'])) {
    $targetDir = "../../uploads/";
    if (!is_dir($targetDir)) mkdir($targetDir, 0777, true);

    $fileName = basename($_FILES["file"]["name"]);
    $targetFilePath = $targetDir . $submission_id . "_" . $fileName;

    if (move_uploaded_file($_FILES["file"]["tmp_name"], $targetFilePath)) {
        $file_path = "http://localhost/tender-horizon-suite-main/tender-horizon-suite-main/uploads/" . $submission_id . "_" . $fileName;
    } else {
        die("File upload failed");
    }
} else {
    die("No file uploaded");
}

$stmt = $conn->prepare("INSERT INTO submissions (submission_id, tender, vendor, amount, date_submitted, status, file_path) VALUES (?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("sssisss", $submission_id, $tender, $vendor, $amount, $date, $status, $file_path);

if ($stmt->execute()) {
    echo "Submission added successfully";
} else {
    echo "Database error: " . $conn->error;
}
?>
