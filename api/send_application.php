<?php
// send_application.php
// Receives multipart/form-data from the Apply modal, stores uploaded files and emails everything to the client using PHPMailer.
// Note: install PHPMailer via Composer in the api folder or include PHPMailer sources as shown.

$allowedOrigin = 'http://192.168.100.158:8081';
header("Access-Control-Allow-Origin: {$allowedOrigin}");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Adjust these requires depending on how PHPMailer was installed
require 'PHPMailer/src/Exception.php';
require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method, POST expected.');
    }

    // Required form fields
    $application_id   = trim($_POST['application_id'] ?? ('APP-' . time()));
    $name             = trim($_POST['name'] ?? '');
    $applicant_email  = trim($_POST['email'] ?? '');
    $message          = trim($_POST['message'] ?? '');
    $vendorCategory   = trim($_POST['vendorCategory'] ?? '');
    $vendorStatus     = trim($_POST['vendorStatus'] ?? '');
    $pastContracts    = trim($_POST['pastContracts'] ?? '');
    $tender_id        = trim($_POST['tender_id'] ?? '');
    $status           = trim($_POST['status'] ?? 'Under Review');

    // Email specific
    $clientEmail = trim($_POST['clientEmail'] ?? '');
    $subject     = trim($_POST['subject'] ?? "Tender Application: {$application_id}");
    $cc          = trim($_POST['cc'] ?? '');

    if (!$clientEmail) throw new Exception('Client email is required.');
    if (!$name || !$applicant_email) throw new Exception('Applicant name and email are required.');

    // Prepare upload directory
    $baseUploadDir = __DIR__ . '/uploads/applications/';
    if (!is_dir($baseUploadDir) && !mkdir($baseUploadDir, 0755, true)) {
        throw new Exception('Unable to create base upload directory.');
    }
    $safeAppId = preg_replace('/[^A-Za-z0-9_\-]/', '_', $application_id);
    $uploadDir = $baseUploadDir . $safeAppId . '/';
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
        throw new Exception('Unable to create upload directory.');
    }

    $savedFiles = [];
    // helper to store a single uploaded file
    $saveSingleFile = function($fieldName) use (&$savedFiles, $uploadDir) {
        if (!isset($_FILES[$fieldName])) return null;
        $file = $_FILES[$fieldName];
        if (!is_uploaded_file($file['tmp_name'])) return null;
        $original = basename($file['name']);
        $safe = preg_replace('/[^A-Za-z0-9_\.\-]/', '_', $original);
        $target = $uploadDir . $safe;
        if (!move_uploaded_file($file['tmp_name'], $target)) {
            throw new Exception("Failed to save uploaded file: {$original}");
        }
        $savedFiles[$fieldName] = $target;
        return $target;
    };

    // Save single files
    $techPath = $saveSingleFile('technicalProposal');
    $finPath  = $saveSingleFile('financialProposal');
    $regPath  = $saveSingleFile('registrationCertificate');
    $taxPath  = $saveSingleFile('taxCompliance');

    // Save references (multiple)
    $referencesSaved = [];
    if (isset($_FILES['references']) && is_array($_FILES['references']['name'])) {
        $count = count($_FILES['references']['name']);
        for ($i = 0; $i < $count; $i++) {
            if (!$_FILES['references']['tmp_name'][$i]) continue;
            $original = basename($_FILES['references']['name'][$i]);
            $safe = preg_replace('/[^A-Za-z0-9_\.\-]/', '_', $original);
            $target = $uploadDir . $safe;
            if (!move_uploaded_file($_FILES['references']['tmp_name'][$i], $target)) {
                throw new Exception("Failed to save reference file: {$original}");
            }
            $referencesSaved[] = $target;
        }
    } else {
        foreach ($_FILES as $key => $fileInfo) {
            if (strpos($key, 'references') === 0) {
                if (is_array($fileInfo['name'])) {
                    for ($i = 0; $i < count($fileInfo['name']); $i++) {
                        if (!$fileInfo['tmp_name'][$i]) continue;
                        $original = basename($fileInfo['name'][$i]);
                        $safe = preg_replace('/[^A-Za-z0-9_\.\-]/', '_', $original);
                        $target = $uploadDir . $safe;
                        if (!move_uploaded_file($fileInfo['tmp_name'][$i], $target)) {
                            throw new Exception("Failed to save reference file: {$original}");
                        }
                        $referencesSaved[] = $target;
                    }
                } else {
                    if (is_uploaded_file($fileInfo['tmp_name'])) {
                        $original = basename($fileInfo['name']);
                        $safe = preg_replace('/[^A-Za-z0-9_\.\-]/', '_', $original);
                        $target = $uploadDir . $safe;
                        if (!move_uploaded_file($fileInfo['tmp_name'], $target)) {
                            throw new Exception("Failed to save reference file: {$original}");
                        }
                        $referencesSaved[] = $target;
                    }
                }
            }
        }
    }

    // Build a beautiful HTML email with inline styles and embedded SVG icons
    // Inline SVGs are used so the email looks good without external image dependencies.
    $svgEnvelope = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="email"><path d="M3 8.2v7.6C3 17.55 3.45 18 3.99 18h16.02c.54 0 .99-.45 .99-1.2V8.2l-9.01 5.4L3 8.2z" fill="#60A5FA"/><path d="M21 6H3c-.55 0-1 .45-1 1.01v.19l10 6 10-6v-.2C22 6.45 21.55 6 21 6z" fill="#3B82F6"/></svg>';
    $svgBriefcase = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="briefcase"><path d="M10 2h4v2h-4V2z" fill="#A78BFA"/><path d="M20 7h-3V6a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v1H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" fill="#7C3AED"/></svg>';
    $svgPaperclip = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="attachment"><path d="M21 12.5V7a5 5 0 0 0-10 0v6.5a3.5 3.5 0 0 0 7 0V9" stroke="#F97316" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // Build attachments list HTML
    $attachmentsHtml = '';
    if ($techPath) $attachmentsHtml .= '<li>Technical Proposal: '.htmlspecialchars(basename($techPath)).'</li>';
    if ($finPath)  $attachmentsHtml .= '<li>Financial Proposal: '.htmlspecialchars(basename($finPath)).'</li>';
    if ($regPath)  $attachmentsHtml .= '<li>Registration Certificate: '.htmlspecialchars(basename($regPath)).'</li>';
    if ($taxPath)  $attachmentsHtml .= '<li>Tax Compliance: '.htmlspecialchars(basename($taxPath)).'</li>';
    foreach ($referencesSaved as $r) {
        $attachmentsHtml .= '<li>Reference: '.htmlspecialchars(basename($r)).'</li>';
    }
    if ($attachmentsHtml === '') $attachmentsHtml = '<li>No attachments provided.</li>';

    // A clean, modern email template using table layout for better compatibility in email clients
    $bodyHtml = '
    <!doctype html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width">
      <title>Tender Application</title>
    </head>
    <body style="margin:0; padding:0; background:#f3f6fb; font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, \'Helvetica Neue\', Arial; color:#0f172a;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fb; padding:30px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="680" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#fff 0%, #fbfdff 100%); border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(15,23,42,0.08);">
              <!-- Header -->
              <tr>
                <td style="padding:22px 28px; background:linear-gradient(90deg,#60A5FA 0%, #7C3AED 100%); color:#fff;">
                  <table role="presentation" width="100%">
                    <tr>
                      <td style="vertical-align:middle;">
                        <div style="display:flex;align-items:center;gap:12px;">
                          <div style="width:44px;height:44px;border-radius:10px;background:rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:center;">'.$svgEnvelope.'</div>
                          <div>
                            <div style="font-size:18px;font-weight:700;line-height:1;">Tender Application Received</div>
                            <div style="font-size:13px;opacity:0.9;margin-top:4px;">Application ID: '.htmlspecialchars($application_id).'</div>
                          </div>
                        </div>
                      </td>
                      <td style="text-align:right;vertical-align:middle;font-size:13px;opacity:0.95;">'.date('F j, Y, g:i a').'</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:24px 28px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding-bottom:14px;">
                        <h3 style="margin:0 0 8px 0; color:#0f172a; font-size:16px;">Applicant Information</h3>
                        <div style="font-size:14px; color:#334155;">
                          <strong style="display:inline-block;width:120px;">Name:</strong> '.htmlspecialchars($name).'<br/>
                          <strong style="display:inline-block;width:120px;">Email:</strong> '.htmlspecialchars($applicant_email).'<br/>
                          <strong style="display:inline-block;width:120px;">Tender:</strong> '.htmlspecialchars($tender_id ?: "—").'
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding-bottom:14px;">
                        <h3 style="margin:0 0 8px 0; color:#0f172a; font-size:16px;">Company / Vendor</h3>
                        <div style="font-size:14px; color:#334155;">
                          <strong style="display:inline-block;width:120px;">Category:</strong> '.nl2br(htmlspecialchars($vendorCategory)).'<br/>
                          <strong style="display:inline-block;width:120px;">Status:</strong> '.nl2br(htmlspecialchars($vendorStatus)).'<br/>
                          <strong style="display:inline-block;width:120px;">Past Contracts:</strong><br/>
                          <div style="margin-left:122px;color:#475569;">'.nl2br(htmlspecialchars($pastContracts)).'</div>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding-bottom:14px;">
                        <h3 style="margin:0 0 8px 0; color:#0f172a; font-size:16px;">Message</h3>
                        <div style="font-size:14px;color:#334155;line-height:1.5;">'.nl2br(htmlspecialchars($message) ?: "<i>No additional message provided.</i>").'</div>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding-bottom:4px;">
                        <h3 style="margin:0 0 8px 0; color:#0f172a; font-size:16px;">Attachments</h3>
                        <div style="font-size:14px;color:#334155;">
                          <ul style="margin:0;padding-left:20px;color:#475569;">'.$attachmentsHtml.'</ul>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td style="padding-top:18px;">
                        <div style="display:flex;gap:12px;align-items:center;">
                          <div style="width:44px;height:44px;border-radius:8px;background:linear-gradient(135deg,#60A5FA,#7C3AED);display:flex;align-items:center;justify-content:center;">'.$svgBriefcase.'</div>
                          <div style="font-size:13px;color:#475569;">This application was submitted via the Tender Horizon Suite. All attachments are included with this message and stored for tracking under application ID <strong>'.htmlspecialchars($application_id).'</strong>.</div>
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f8fafc;padding:18px 28px;color:#334155;font-size:13px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
                    <div>Need help? <a href="mailto:admin@yourdomain.local" style="color:#3B82F6;text-decoration:none;">Contact support</a></div>
                    <div style="color:#9aa4b2;">Tender Horizon Suite</div>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    ';

    // Setup PHPMailer and SMTP (Gmail with provided credentials)
    $mail = new PHPMailer(true);
    $mail->SMTPDebug = 0; // 0 = off (for production)
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = 'orachag14@gmail.com';
    $mail->Password   = 'pbfrorgtewdxnkcl'; // app password
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS; // use implicit TLS on 465
    $mail->Port       = 465;

    $mail->setFrom('no-reply@yourdomain.local', 'Tender System');
    $mail->addAddress($clientEmail);

    // Add CCs if provided (comma separated)
    if ($cc) {
        $ccs = array_filter(array_map('trim', explode(',', $cc)));
        foreach ($ccs as $c) {
            if (filter_var($c, FILTER_VALIDATE_EMAIL)) $mail->addCC($c);
        }
    }

    // Reply-to applicant
    if (filter_var($applicant_email, FILTER_VALIDATE_EMAIL)) {
        $mail->addReplyTo($applicant_email, $name);
    }

    $mail->isHTML(true);
    $mail->Subject = $subject;
    $mail->Body    = $bodyHtml;
    // Plain text fallback
    $plain = "Tender Application: {$application_id}\nApplicant: {$name} <{$applicant_email}>\nTender ID: {$tender_id}\n\nMessage:\n" . strip_tags($message) . "\n\nAttachments:\n";
    if ($techPath) $plain .= "- Technical: ".basename($techPath)."\n";
    if ($finPath)  $plain .= "- Financial: ".basename($finPath)."\n";
    if ($regPath)  $plain .= "- Registration: ".basename($regPath)."\n";
    if ($taxPath)  $plain .= "- Tax: ".basename($taxPath)."\n";
    foreach ($referencesSaved as $r) { $plain .= "- Reference: ".basename($r)."\n"; }
    $mail->AltBody = $plain;

    // Attach files if present
    if ($techPath && file_exists($techPath)) $mail->addAttachment($techPath);
    if ($finPath  && file_exists($finPath))  $mail->addAttachment($finPath);
    if ($regPath  && file_exists($regPath))  $mail->addAttachment($regPath);
    if ($taxPath  && file_exists($taxPath))  $mail->addAttachment($taxPath);
    foreach ($referencesSaved as $rfile) {
        if (file_exists($rfile)) $mail->addAttachment($rfile);
    }

    // Send mail
    if (!$mail->send()) {
        throw new Exception('Mail error: ' . $mail->ErrorInfo);
    }

    // Success response
    echo json_encode([
        'success' => true,
        'application_id' => $application_id,
        'files' => array_values($savedFiles),
        'references' => $referencesSaved,
        'message' => 'Application received and emailed.'
    ]);
    exit;
} catch (Exception $ex) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $ex->getMessage()]);
    exit;
}
?>