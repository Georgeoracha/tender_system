<?php
header("Access-Control-Allow-Origin: *"); // adjust to frontend URL
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

include('dbconnect.php');

$action = $_GET['action'] ?? '';

try {
    switch($action){
        case 'stats':
            $res = $conn->query("SELECT COUNT(*) as active_tenders FROM tenders WHERE status='Open'");
            $active_tenders = $res->fetch_assoc()['active_tenders'];

            $res = $conn->query("SELECT COUNT(*) as total_vendors FROM vendors");
            $total_vendors = $res->fetch_assoc()['total_vendors'];

            $res = $conn->query("SELECT COUNT(*) as submissions FROM submissions");
            $submissions = $res->fetch_assoc()['submissions'];

            $res = $conn->query("SELECT COUNT(*) as pending_reviews FROM submissions WHERE status='Under Review'");
            $pending_reviews = $res->fetch_assoc()['pending_reviews'];

            echo json_encode([
                [
                    "title"=>"Active Tenders","value"=>$active_tenders,
                    "icon"=>"FileText","color"=>"text-primary","bg"=>"bg-primary/10"
                ],
                [
                    "title"=>"Total Vendors","value"=>$total_vendors,
                    "icon"=>"Users","color"=>"text-accent","bg"=>"bg-accent/10"
                ],
                [
                    "title"=>"Submissions","value"=>$submissions,
                    "icon"=>"CheckCircle","color"=>"text-green-500","bg"=>"bg-green-500/10"
                ],
                [
                    "title"=>"Pending Reviews","value"=>$pending_reviews,
                    "icon"=>"Clock","color"=>"text-amber-500","bg"=>"bg-amber-500/10"
                ]
            ]);
            break;

        case 'recent_tenders':
            $res = $conn->query("SELECT id, tender_id, title, status, deadline,
                (SELECT COUNT(*) FROM submissions s WHERE s.tender=t.tender_id) as submissions
                FROM tenders t ORDER BY id DESC LIMIT 10");
            echo json_encode($res->fetch_all(MYSQLI_ASSOC));
            break;

        default:
            echo json_encode(["error"=>"Invalid action"]);
    }
} catch(Exception $e){
    http_response_code(500);
    echo json_encode(["error"=>$e->getMessage()]);
}
?>
