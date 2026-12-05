<?php
/**
 * Beznaděj – počítadlo návštěv.
 * POST = započítat návštěvu a vrátit počet, GET = jen vrátit počet.
 * Hra posílá POST jen jednou za návštěvu (relaci prohlížeče).
 * Hodnota je v api/counter.txt (přímý přístup blokuje .htaccess).
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$file = __DIR__ . '/counter.txt';
$fp = fopen($file, 'c+');
if (!$fp) { http_response_code(500); echo json_encode(['error' => 'counter']); exit; }
flock($fp, LOCK_EX);
$count = (int)stream_get_contents($fp);
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $count++;
  ftruncate($fp, 0);
  rewind($fp);
  fwrite($fp, (string)$count);
  fflush($fp);
}
flock($fp, LOCK_UN);
fclose($fp);
echo json_encode(['count' => $count]);
