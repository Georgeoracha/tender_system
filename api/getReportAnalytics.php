<?php
header("Content-Type: application/json");
include('dbconnect.php');

if (!isset($_GET['id'])) {
    echo json_encode(["error" => "Report ID is required"]);
    exit;
}

$reportId = intval($_GET['id']);

// Get report details
$stmt = $conn->prepare("SELECT * FROM reports WHERE id = ?");
$stmt->bind_param("i", $reportId);
$stmt->execute();
$reportResult = $stmt->get_result();
$report = $reportResult->fetch_assoc();

if (!$report) {
    echo json_encode(["error" => "Report not found"]);
    exit;
}

$stats = [];
$chartData = [];

switch ($report['title']) {
    case 'Monthly Tender Report':
        $month = date("Y-m", strtotime($report['report_date']));

        // Total tenders
        $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM tenders WHERE DATE_FORMAT(deadline,'%Y-%m') = ?");
        $stmt->bind_param("s",$month);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Tenders Created","value"=>$row['total'],"trend"=>"+5%"];

        // Total submissions
        $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM submissions WHERE DATE_FORMAT(submission_date,'%Y-%m') = ?");
        $stmt->bind_param("s",$month);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Total Submissions","value"=>$row['total'],"trend"=>"+8%"];

        // Weekly chart
        for($w=1;$w<=4;$w++){
            $startWeek = date("Y-m-d", strtotime($month."-01 +".($w-1)*7." days"));
            $endWeek = date("Y-m-d", strtotime($startWeek." +6 days"));
            $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM submissions WHERE submission_date BETWEEN ? AND ?");
            $stmt->bind_param("ss",$startWeek,$endWeek);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $chartData[] = ["name"=>"Week $w","submissions"=>$row['total']];
        }
        break;

    case 'Vendor Performance Analysis':
        $stmt = $conn->prepare("SELECT AVG(rating) AS avg_rating, COUNT(*) AS total_vendors FROM vendors");
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Avg Vendor Rating","value"=>round($row['avg_rating'],2),"trend"=>"+3%"];
        $stats[] = ["label"=>"Total Vendors","value"=>$row['total_vendors'],"trend"=>"+2%"];

        $stmt = $conn->prepare("SELECT name, contracts FROM vendors LIMIT 5");
        $stmt->execute();
        $result = $stmt->get_result();
        while($r = $result->fetch_assoc()){
            $chartData[] = ["name"=>$r['name'],"submissions"=>$r['contracts']];
        }
        break;

    case 'Budget Utilization Report':
        $stmt = $conn->prepare("SELECT SUM(budget) AS total_budget FROM tenders");
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Total Budget","value"=>$row['total_budget'],"trend"=>"+5%"];

        $stmt = $conn->prepare("SELECT SUM(REPLACE(amount,'$','')) AS total_spent FROM submissions WHERE status='Approved'");
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Total Spent","value"=>$row['total_spent'],"trend"=>"+8%"];

        // Weekly spending chart
        for($w=1;$w<=4;$w++){
            $startWeek = date("Y-m-d", strtotime($report['report_date']."-01 +".($w-1)*7." days"));
            $endWeek = date("Y-m-d", strtotime($startWeek." +6 days"));
            $stmt = $conn->prepare("SELECT SUM(REPLACE(amount,'$','')) AS spent FROM submissions WHERE status='Approved' AND submission_date BETWEEN ? AND ?");
            $stmt->bind_param("ss",$startWeek,$endWeek);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $chartData[] = ["name"=>"Week $w","submissions"=>$row['spent'] ?: 0];
        }
        break;

    case 'Application Statistics':
        $stmt = $conn->prepare("SELECT COUNT(*) AS total_apps FROM tender_applications");
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Total Applications","value"=>$row['total_apps'],"trend"=>"+7%"];

        $stmt = $conn->prepare("SELECT COUNT(DISTINCT name) AS vendors FROM tender_applications");
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stats[] = ["label"=>"Vendors Participated","value"=>$row['vendors'],"trend"=>"+5%"];

        for($w=1;$w<=4;$w++){
            $startWeek = date("Y-m-d", strtotime($report['report_date']."-01 +".($w-1)*7." days"));
            $endWeek = date("Y-m-d", strtotime($startWeek." +6 days"));
            $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM tender_applications WHERE applied_at BETWEEN ? AND ?");
            $stmt->bind_param("ss",$startWeek,$endWeek);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();
            $chartData[] = ["name"=>"Week $w","submissions"=>$row['total']];
        }
        break;

    default:
        $stats = [["label"=>"No Data","value"=>0,"trend"=>"+0%"]];
        $chartData = [];
        break;
}

echo json_encode([
    "report"=>$report,
    "stats"=>$stats,
    "chartData"=>$chartData
]);

$conn->close();
?>
