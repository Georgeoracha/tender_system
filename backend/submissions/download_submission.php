<?php
if (!isset($_GET['file'])) die("No file specified");

$filePath = "../../uploads/" . basename($_GET['file']);
if (!file_exists($filePath)) die("File not found");

header('Content-Description: File Transfer');
header('Content-Type: application/octet-stream');
header('Content-Disposition: attachment; filename="' . basename($filePath) . '"');
header('Content-Length: ' . filesize($filePath));
readfile($filePath);
exit;
?>
