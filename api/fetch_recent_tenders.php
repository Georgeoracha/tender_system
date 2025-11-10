<?php
// fetch_recent_tenders.php
// Fetches configured feeds (RSS/JSON/HTML), filters for HR & IS keywords and inserts new rows into recent_tenders.
// Updated to parse HTML listing pages (provided by user) and extract candidate tender links/titles.
//
// Notes:
// - Uses simple HTML anchor scraping for HTML pages. This is heuristic; if a source has a strict structure
//   we can make a more specific XPath selector for more accurate extraction.
// - Make sure DB credentials match your environment.

header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'tender_horizon';

$mysqli = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed: ' . $mysqli->connect_error]);
    exit;
}
$mysqli->set_charset('utf8mb4');

// Configure sources: HTML listing pages provided by user plus placeholders for RSS/JSON if needed
$SOURCES = [
    ['url' => 'https://www.globaltenders.com/af/africa-hr-management-tenders', 'type' => 'html', 'source' => 'GlobalTenders'],
    ['url' => 'https://tender.theafrica.co.za/procurement/human-resource-tenders', 'type' => 'html', 'source' => 'TheAfrica Tenders'],
    ['url' => 'https://www.tendersontime.com/africa-tenders/human-resource-tenders/', 'type' => 'html', 'source' => 'TendersOnTime'],
    ['url' => 'https://www.kenyatenders.com/products-services/human-resource-tenders/', 'type' => 'html', 'source' => 'KenyaTenders'],
    ['url' => 'https://tenderbulletins.co.za/tender-category/human-resources-and-labour/', 'type' => 'html', 'source' => 'TenderBulletins'],

    // Added by request: new sources
    ['url' => 'https://easytenders.co.za/tenders/human-resources-and-training', 'type' => 'html', 'source' => 'EasyTenders'],
    ['url' => 'https://www.globaltenders.com/africa/af-software-tenders', 'type' => 'html', 'source' => 'GlobalTenders - Software'],
    ['url' => 'https://www.globaltenders.com/south-africa/za-human-resources-tenders', 'type' => 'html', 'source' => 'GlobalTenders - ZA HR'],
    ['url' => 'https://eacc.go.ke/en/default/tenders/', 'type' => 'html', 'source' => 'EACC'],
    // add RSS/JSON sources here as needed
];

// Keywords that indicate HR or Information Systems development tenders
$KEYWORDS = [
    'human resource', 'human resources', 'hr', 'recruitment', 'staffing',
    'information system', 'information systems', 'information technology',
    'it development', 'software', 'software development', 'system development',
    'application development', 'erp', 'hris', 'payroll', 'hr management'
];

function contains_keyword($text, $keywords) {
    if (!$text) return false;
    $lower = mb_strtolower($text, 'UTF-8');
    foreach ($keywords as $kw) {
        if (mb_stripos($lower, $kw, 0, 'UTF-8') !== false) return true;
    }
    return false;
}

/**
 * Resolve possibly-relative URL ($href) against base ($baseUrl)
 */
function resolve_url($baseUrl, $href) {
    $href = trim($href);
    if ($href === '') return '';
    // Already absolute
    if (preg_match('#^https?://#i', $href)) return $href;
    if (strpos($href, '//') === 0) {
        $scheme = parse_url($baseUrl, PHP_URL_SCHEME) ?: 'https';
        return $scheme . ':' . $href;
    }
    $base = parse_url($baseUrl);
    if (!$base) return $href;
    $scheme = $base['scheme'] ?? 'https';
    $host = $base['host'] ?? '';
    // absolute path
    if (strpos($href, '/') === 0) {
        return $scheme . '://' . $host . $href;
    }
    // relative path
    $path = $base['path'] ?? '/';
    $dir = preg_replace('#/[^/]*$#', '/', $path);
    $abs = $scheme . '://' . $host . rtrim($dir, '/') . '/' . ltrim($href, '/');
    // normalize ../ and ./
    $parts = explode('/', $abs);
    $out = [];
    foreach ($parts as $p) {
        if ($p === '..') array_pop($out);
        elseif ($p === '.' || $p === '') {
            if ($p === '' && count($out) === 0) $out[] = '';
            continue;
        } else $out[] = $p;
    }
    return implode('/', $out);
}

$inserted = 0;
$seen = 0;
$errors = [];

foreach ($SOURCES as $src) {
    $url = $src['url'];
    $type = $src['type'] ?? 'html';
    $sourceName = $src['source'] ?? $url;

    // fetch content with short timeout and a UA
    $ctx = stream_context_create([
        'http' => ['timeout' => 20, 'header' => "User-Agent: Tender-Horizon/1.0\r\nAccept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8\r\n"]
    ]);
    $content = @file_get_contents($url, false, $ctx);
    if ($content === false) {
        $errors[] = "Failed to fetch {$url}";
        continue;
    }

    $items = [];

    if ($type === 'json') {
        $j = json_decode($content, true);
        if (is_array($j)) {
            $candidates = $j['items'] ?? $j['data'] ?? $j['results'] ?? $j;
            if (is_array($candidates)) {
                foreach ($candidates as $it) {
                    $items[] = [
                        'title' => $it['title'] ?? ($it['name'] ?? ''),
                        'link' => $it['link'] ?? ($it['url'] ?? ''),
                        'pubDate' => $it['published'] ?? $it['pubDate'] ?? ($it['date'] ?? ''),
                        'description' => $it['description'] ?? ($it['summary'] ?? ''),
                    ];
                }
            }
        }
    } elseif ($type === 'rss' || $type === 'atom') {
        // existing RSS/ATOM handling
        libxml_use_internal_errors(true);
        $xml = @simplexml_load_string($content, "SimpleXMLElement", LIBXML_NOCDATA);
        if ($xml === false) {
            $errors[] = "Failed to parse XML from {$url}";
            continue;
        }
        if (isset($xml->channel->item)) {
            foreach ($xml->channel->item as $it) {
                $link = (string)($it->link ?? '');
                if (!$link && isset($it->enclosure['url'])) $link = (string)$it->enclosure['url'];
                $items[] = [
                    'title' => (string)$it->title,
                    'link' => $link,
                    'pubDate' => (string)$it->pubDate,
                    'description' => (string)$it->description,
                ];
            }
        } elseif (isset($xml->entry)) {
            foreach ($xml->entry as $it) {
                $link = '';
                if (isset($it->link)) {
                    foreach ($it->link as $l) {
                        $attrs = $l->attributes();
                        if (isset($attrs['href'])) { $link = (string)$attrs['href']; break;}
                    }
                }
                $items[] = [
                    'title' => (string)$it->title,
                    'link' => $link,
                    'pubDate' => (string)($it->updated ?? $it->published ?? ''),
                    'description' => (string)($it->summary ?? $it->content ?? ''),
                ];
            }
        }
    } else {
        // HTML listing page parsing (heuristic)
        libxml_use_internal_errors(true);
        $dom = new DOMDocument();
        // Convert to UTF-8-safe HTML
        $ok = @$dom->loadHTML(mb_convert_encoding($content, 'HTML-ENTITIES', 'UTF-8'));
        if ($ok === false) {
            $errors[] = "Failed to parse HTML from {$url}";
            continue;
        }
        $xpath = new DOMXPath($dom);

        // Find anchor nodes - we attempt to prefer anchors that look like tender links:
        // heuristics: link text contains "tender" or parent contains date/metadata, or href contains 'tender' / 'procure' / 'tenders'
        $nodes = $xpath->query("//a[@href]");
        $count = 0;
        foreach ($nodes as $node) {
            if ($count >= 60) break; // limit per source to avoid huge loops
            /** @var DOMElement $node */
            $href = trim($node->getAttribute('href'));
            $text = trim($node->textContent);

            // skip empty text and very short non-descriptive anchors without nearby text
            if ($text === '') {
                // try alt/title
                $text = trim($node->getAttribute('title') ?? '');
            }
            // use parent node text as description if link text is short
            $parentText = trim($node->parentNode ? $node->parentNode->textContent : '');
            if (strlen($text) < 6 && strlen($parentText) > 20) {
                $text = preg_replace('/\s+/', ' ', $parentText);
            }

            if (!$href || !$text) continue;

            // heuristics to limit to likely tender links:
            $hrefLower = mb_strtolower($href, 'UTF-8');
            $textLower = mb_strtolower($text, 'UTF-8');
            $isLikelyTender = false;
            if (strpos($hrefLower, 'tender') !== false || strpos($hrefLower, 'procure') !== false || strpos($hrefLower, 'tenders') !== false) $isLikelyTender = true;
            if (strpos($textLower, 'tender') !== false || strpos($textLower, 'procurement') !== false || strpos($textLower, 'request for') !== false) $isLikelyTender = true;
            // allow more permissive selection too in case titles include HR/IS keywords
            if (!$isLikelyTender && contains_keyword($text . ' ' . $parentText, $KEYWORDS)) $isLikelyTender = true;
            if (!$isLikelyTender) continue;

            // resolve relative urls
            $abs = resolve_url($url, $href);
            if (!$abs) continue;

            // description: combine anchor text and small surrounding text
            $snippet = strip_tags($text);
            // prefer paragraph sibling text if available
            $sibling = $node->parentNode->nextSibling;
            if ($sibling && $sibling->nodeType === XML_ELEMENT_NODE) {
                $siblingText = trim($sibling->textContent);
                if ($siblingText && strlen($siblingText) < 500) $snippet .= ' — ' . strip_tags($siblingText);
            }

            $items[] = [
                'title' => $text,
                'link' => $abs,
                'pubDate' => '', // unknown on HTML listing
                'description' => $snippet,
            ];
            $count++;
        }
    }

    // process items
    foreach ($items as $it) {
        $title = trim($it['title'] ?? '');
        $link = trim($it['link'] ?? '');
        $pub = trim($it['pubDate'] ?? '');
        $desc = trim($it['description'] ?? '');

        // skip if no link or title
        if (!$link || !$title) continue;

        // check keyword match in title or description
        if (!contains_keyword($title . ' ' . $desc, $KEYWORDS)) {
            continue;
        }

        // normalize published_at
        $published_at = null;
        if ($pub) {
            $ts = strtotime($pub);
            if ($ts !== false) $published_at = date('Y-m-d H:i:s', $ts);
        }

        // attempt insert, avoid duplicates by url
        $stmt = $mysqli->prepare("INSERT INTO `recent_tenders` (title, url, source, snippet, published_at, fetched_at) VALUES (?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE fetched_at = NOW()");
        if (!$stmt) { $errors[] = "Prepare failed: " . $mysqli->error; break; }
        $snippet = mb_substr(strip_tags($desc), 0, 800);
        $stmt->bind_param('sssss', $title, $link, $sourceName, $snippet, $published_at);
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) $inserted++;
            else $seen++;
        } else {
            $errors[] = "Insert failed for {$link}: " . $stmt->error;
        }
        $stmt->close();
    }
}

// return result
echo json_encode([
    'ok' => true,
    'inserted' => $inserted,
    'seen' => $seen,
    'errors' => $errors,
]);
$mysqli->close();