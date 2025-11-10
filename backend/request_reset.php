<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
include("dbconnect.php");

// Ensure PHP uses correct timezone
date_default_timezone_set("Africa/Nairobi");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
require 'PHPMailer/PHPMailer/src/Exception.php';
require 'PHPMailer/PHPMailer/src/PHPMailer.php';
require 'PHPMailer/PHPMailer/src/SMTP.php';

$data = json_decode(file_get_contents("php://input"), true);
$email = trim($data['email'] ?? '');

if (empty($email)) {
    echo json_encode(["success" => false, "message" => "Email is required."]);
    exit;
}

// Check if user exists
$stmt = $conn->prepare("SELECT id, name FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "No account found with that email."]);
    exit;
}

$user = $result->fetch_assoc();
$token = bin2hex(random_bytes(32));
$expires = date("Y-m-d H:i:s", strtotime("+1 hour")); // 1 hour from now

// Store token and expiry
$update = $conn->prepare("UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?");
$update->bind_param("ssi", $token, $expires, $user['id']);
$update->execute();

// Build reset link
$resetLink = "http://10.10.1.165:8080/reset-password?token=$token";

// Send email
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = 'orachag14@gmail.com'; // your email
    $mail->Password = 'egzxwyhycqlicqet';  // your app password
    $mail->SMTPSecure = 'tls';
    $mail->Port = 587;

    $mail->setFrom('orachag14@gmail.com', 'Tender Horizon');
    $mail->addAddress($email);
    $mail->isHTML(true);
    $mail->Subject = 'Password Reset Request';
    $mail->Body = "
        <h2>Password Reset</h2>
        <p>Hello {$user['name']},</p>
        <p>Click the link below to reset your password (valid for 1 hour):</p>
        <a href='$resetLink'>$resetLink</a>
    ";

    $mail->send();
    echo json_encode(["success" => true, "message" => "Password reset link sent to your email."]);
} catch (Exception $e) {
    error_log("Mail Error: " . $mail->ErrorInfo);
    echo json_encode(["success" => false, "message" => "Email could not be sent."]);
}
?>
