<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
include('dbconnect.php');

$res = $conn->query("SELECT * FROM vendors ORDER BY name ASC");
$vendors = [];

if($res){
    while($row = $res->fetch_assoc()){
        $vendors[] = $row;
    }
    echo json_encode(["success" => true, "vendors" => $vendors]);
} else {
    echo json_encode(["success" => false, "message" => $conn->error]);
}
?>
