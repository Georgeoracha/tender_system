<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

include('dbconnect.php');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// GET: Fetch all tenders + teams + prequalifications
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "SELECT t.id, t.tender_id, t.title, t.category, t.budget, t.deadline, t.status,
                   GROUP_CONCAT(DISTINCT tt.name) AS team_members,
                   GROUP_CONCAT(DISTINCT pq.name) AS prequalifications
            FROM tenders t
            LEFT JOIN tender_team tt ON t.id = tt.tender_id
            LEFT JOIN tender_prequalifications pq ON t.id = pq.tender_id
            GROUP BY t.id";
    $result = $conn->query($sql);
    $tenders = [];
    while ($row = $result->fetch_assoc()) $tenders[] = $row;
    echo json_encode($tenders);
}

// POST: Create tender
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !isset($_GET['action'])) {
    $input = json_decode(file_get_contents("php://input"), true);
    $title = $conn->real_escape_string($input['title']);
    $category = $conn->real_escape_string($input['category']);
    $budget = $conn->real_escape_string($input['budget']);
    $deadline = $conn->real_escape_string($input['deadline']);
    $status = $conn->real_escape_string($input['status'] ?? 'Open');
    $team = $input['team'] ?? [];
    $prequalifications = $input['prequalifications'] ?? [];

    $res = $conn->query("SELECT COUNT(*) as count FROM tenders");
    $row = $res->fetch_assoc();
    $tender_id = "TND-" . str_pad($row['count'] + 1, 3, "0", STR_PAD_LEFT);

    $sql = "INSERT INTO tenders (tender_id, title, category, budget, deadline, status) VALUES ('$tender_id','$title','$category','$budget','$deadline','$status')";
    if ($conn->query($sql)) {
        $newId = $conn->insert_id;

        foreach ($team as $member) {
            $name = $conn->real_escape_string($member);
            $conn->query("INSERT INTO tender_team (tender_id, name) VALUES ($newId,'$name')");
        }
        foreach ($prequalifications as $pq) {
            $name = $conn->real_escape_string($pq);
            $conn->query("INSERT INTO tender_prequalifications (tender_id, name) VALUES ($newId,'$name')");
        }

        echo json_encode(["message"=>"Tender created successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["error"=>$conn->error]);
    }
}

// PUT: Update tender
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = json_decode(file_get_contents("php://input"), true);
    $id = intval($input['id']);
    $title = $conn->real_escape_string($input['title']);
    $category = $conn->real_escape_string($input['category']);
    $budget = $conn->real_escape_string($input['budget']);
    $deadline = $conn->real_escape_string($input['deadline']);
    $status = $conn->real_escape_string($input['status']);
    $team = $input['team'] ?? [];
    $prequalifications = $input['prequalifications'] ?? [];

    $sql = "UPDATE tenders SET title='$title', category='$category', budget='$budget', deadline='$deadline', status='$status' WHERE id=$id";
    if ($conn->query($sql)) {
        $conn->query("DELETE FROM tender_team WHERE tender_id=$id");
        $conn->query("DELETE FROM tender_prequalifications WHERE tender_id=$id");
        foreach ($team as $member) {
            $name = $conn->real_escape_string($member);
            $conn->query("INSERT INTO tender_team (tender_id,name) VALUES ($id,'$name')");
        }
        foreach ($prequalifications as $pq) {
            $name = $conn->real_escape_string($pq);
            $conn->query("INSERT INTO tender_prequalifications (tender_id,name) VALUES ($id,'$name')");
        }
        echo json_encode(["message"=>"Tender updated successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["error"=>$conn->error]);
    }
}

// DELETE: Delete tender
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $input = json_decode(file_get_contents("php://input"), true);
    $id = intval($input['id']);
    $conn->query("DELETE FROM tender_team WHERE tender_id=$id");
    $conn->query("DELETE FROM tender_prequalifications WHERE tender_id=$id");
    $sql = "DELETE FROM tenders WHERE id=$id";
    if ($conn->query($sql)) echo json_encode(["message"=>"Tender deleted successfully"]);
    else { http_response_code(500); echo json_encode(["error"=>$conn->error]); }
}

// POST: Apply for tender
if ($_SERVER['REQUEST_METHOD']==='POST' && isset($_GET['action']) && $_GET['action']==='apply') {
    $input = json_decode(file_get_contents("php://input"), true);
    $tender_id = intval($input['tender_id']);
    $name = $conn->real_escape_string($input['name']);
    $email = $conn->real_escape_string($input['email']);
    $message = $conn->real_escape_string($input['message']);

    $sql = "INSERT INTO tender_applications (tender_id, applicant_name, applicant_email, message) VALUES ($tender_id,'$name','$email','$message')";
    if ($conn->query($sql)) echo json_encode(["message"=>"Application submitted successfully"]);
    else { http_response_code(500); echo json_encode(["error"=>$conn->error]); }
}

$conn->close();
?>
