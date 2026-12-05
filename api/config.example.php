<?php
// Zkopíruj tento soubor jako config.php a doplň svůj API klíč.
// config.php nikdy nesdílej a nedávej do veřejného repozitáře.
return [
  'api_key'        => 'SEM_VLOZ_NOVY_KLIC',
  'model'          => 'gpt-4o-mini',
  'max_tokens'     => 300,
  'temperature'    => 0.8,
  'max_per_minute' => 8,                       // limit dotazů na návštěvníka
  'log_file'       => __DIR__ . '/erebus_log.txt', // '' = nelogovat
];
