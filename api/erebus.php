<?php
/**
 * Beznaděj – serverový prostředník pro chat s AI (Erebus a další terminály).
 *
 * Hra posílá jen historii konverzace a identifikaci terminálu (místnost + objekt).
 * Persona (systémový prompt) se NEposílá z prohlížeče – čte se ze souboru
 * data/game.js, který upravuješ v editoru. Díky tomu nikdo cizí nemůže
 * tvůj API klíč zneužít pro libovolné dotazy.
 *
 * API klíč patří do api/config.php (vzor: api/config.example.php).
 * config.php nikdy nedávej do veřejného repozitáře.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function fail($code, $msg) { http_response_code($code); echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Pouze POST.');

$configFile = __DIR__ . '/config.php';
if (!file_exists($configFile)) fail(503, 'Chybí api/config.php.');
$cfg = require $configFile;
if (empty($cfg['api_key'])) fail(503, 'Není nastaven API klíč.');

// --- jednoduchý limit požadavků na návštěvníka ---
session_start();
$now = time();
$_SESSION['bz_hits'] = array_values(array_filter($_SESSION['bz_hits'] ?? [], fn($t) => $t > $now - 60));
if (count($_SESSION['bz_hits']) >= ($cfg['max_per_minute'] ?? 8)) fail(429, 'Příliš mnoho dotazů, zkus to za chvíli.');
$_SESSION['bz_hits'][] = $now;
session_write_close();

// --- vstup ---
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) fail(400, 'Neplatný požadavek.');
$roomId = (string)($in['room'] ?? '');
$objId  = (string)($in['object'] ?? '');

// --- načtení dat hry a nalezení terminálu ---
$raw = file_get_contents(__DIR__ . '/../data/game.js');
$json = preg_replace(['/^\s*window\.GAME_DATA\s*=\s*/', '/;\s*$/'], '', $raw);
$data = json_decode($json, true);
if (!$data) fail(500, 'Nelze načíst data hry.');
$term = null;
foreach (($data['rooms'][$roomId]['objects'] ?? []) as $o) {
  if (($o['id'] ?? '') === $objId && ($o['kind'] ?? '') === 'terminal') { $term = $o['terminal'] ?? []; break; }
}
if ($term === null) fail(404, 'Terminál nenalezen.');

// --- sestavení zpráv ---
$system = trim($term['persona'] ?? '');
if (!empty($term['knowledge'])) $system .= "\n\nDalší znalosti: " . mb_substr($term['knowledge'], 0, 4000);
if (!empty($term['useGameState']) && !empty($in['state']) && is_array($in['state'])) {
  $clean = fn($a) => implode(', ', array_slice(array_map(fn($s) => mb_substr(strip_tags((string)$s), 0, 60), (array)$a), 0, 80));
  $system .= "\n\nCo víš o člověku, se kterým mluvíš (využij to, pokud se to hodí, ale neopakuj to doslova): "
    . "prošel místy: " . $clean($in['state']['visited'] ?? []) . ". "
    . "Má u sebe: " . ($clean($in['state']['items'] ?? []) ?: 'nic') . ".";
}
$messages = [['role' => 'system', 'content' => $system]];
foreach (array_slice((array)($in['messages'] ?? []), -12) as $m) {
  $role = ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
  $messages[] = ['role' => $role, 'content' => mb_substr((string)($m['content'] ?? ''), 0, 600)];
}

// --- volání OpenAI ---
$payload = [
  'model' => $cfg['model'] ?? 'gpt-4o-mini',
  'messages' => $messages,
  'max_tokens' => $cfg['max_tokens'] ?? 300,
  'temperature' => $cfg['temperature'] ?? 0.8,
];
$ch = curl_init('https://api.openai.com/v1/chat/completions');
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_TIMEOUT => 30,
  CURLOPT_POSTFIELDS => json_encode($payload),
  CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $cfg['api_key']],
]);
$res = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
if ($res === false || $code >= 400) fail(502, 'AI neodpovídá.');
$reply = json_decode($res, true)['choices'][0]['message']['content'] ?? '';
if ($reply === '') fail(502, 'Prázdná odpověď.');

if (!empty($cfg['log_file'])) {
  $last = end($messages)['content'] ?? '';
  @file_put_contents($cfg['log_file'], date('d.m.Y H:i:s') . " [$roomId/$objId] Dotaz: $last | Odpověď: $reply\n", FILE_APPEND);
}

echo json_encode(['reply' => $reply], JSON_UNESCAPED_UNICODE);
