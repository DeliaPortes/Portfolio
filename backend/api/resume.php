<?php
function handle(string $m, ?string $sub): void {
    $pdo = db();
    if ($m === 'GET') {
        $r = $pdo->query('SELECT file_url,original_name,created_at FROM resumes WHERE is_current=1 ORDER BY id DESC LIMIT 1')->fetch();
        ok($r ?: null);
    }
    require_admin();
    if ($m === 'POST') { // upload or replace
        $u = handle_upload('file', 'pdf', 'resume');
        $pdo->beginTransaction();
        $pdo->exec('UPDATE resumes SET is_current=0');
        $pdo->prepare('INSERT INTO resumes (file_url,original_name,is_current) VALUES (?,?,1)')->execute([$u['url'], $u['name']]);
        $pdo->commit();
        ok(['file_url' => $u['url']], 201);
    }
}
