<?php
function handle(string $m, ?string $sub): void {
    require_admin();
    if ($m !== 'GET') return;
    $pdo = db();
    $count = fn(string $t) => (int)$pdo->query("SELECT COUNT(*) FROM $t")->fetchColumn();
    ok([
        'projects' => $count('projects'), 'certifications' => $count('certifications'), 'experience' => $count('work_experience'),
        'messages' => $count('contact_messages'),
        'unread' => (int)$pdo->query('SELECT COUNT(*) FROM contact_messages WHERE is_read=0')->fetchColumn(),
        'recent' => $pdo->query('SELECT id,full_name,subject,is_read,created_at FROM contact_messages ORDER BY created_at DESC LIMIT 5')->fetchAll(),
    ]);
}
