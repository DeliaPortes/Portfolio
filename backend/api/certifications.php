<?php
function cert_input(array $d): array {
    $e = [];
    $cat = (string)($d['category'] ?? '');
    if (!in_array($cat, ['tesda', 'cisco', 'industry'], true)) $e['category'] = 'Choose TESDA, Cisco or Industry.';
    $title = str_field($d, 'title', 190, true, $e);
    $issuer = str_field($d, 'issuer', 190, true, $e);
    $date = str_field($d, 'date_obtained', 60, false, $e);
    $cred = url_field($d, 'credential_url', $e);
    require_valid($e);
    return [$cat, $title, $issuer, $date, $cred, (int)($d['sort_order'] ?? 0)];
}
function handle(string $m, ?string $sub): void {
    $pdo = db(); $id = (int)($_GET['id'] ?? 0);
    if ($m === 'GET') {
        ok($pdo->query('SELECT id,category,title,issuer,date_obtained,credential_url,file_url,file_type FROM certifications ORDER BY category,sort_order,id')->fetchAll());
    }
    require_admin();
    if ($m === 'POST' && $sub === 'file') { // POST /certifications/file  (multipart: id, file)
        $cid = (int)($_POST['id'] ?? 0);
        $c = $pdo->prepare('SELECT id FROM certifications WHERE id=?'); $c->execute([$cid]);
        if (!$c->fetch()) fail('Certificate not found.', 404);
        $u = handle_upload('file', 'document', 'certificates');
        $pdo->prepare('UPDATE certifications SET file_url=?,file_type=? WHERE id=?')->execute([$u['url'], $u['type'], $cid]);
        ok(['file_url' => $u['url'], 'file_type' => $u['type']]);
    }
    if ($m === 'POST') {
        $pdo->prepare('INSERT INTO certifications (category,title,issuer,date_obtained,credential_url,sort_order) VALUES (?,?,?,?,?,?)')->execute(cert_input(body()));
        ok(['id' => (int)$pdo->lastInsertId()], 201);
    }
    if ($m === 'PUT' && $id) {
        $pdo->prepare('UPDATE certifications SET category=?,title=?,issuer=?,date_obtained=?,credential_url=?,sort_order=? WHERE id=?')->execute([...cert_input(body()), $id]);
        ok(['updated' => true]);
    }
    if ($m === 'DELETE' && $id) {
        $pdo->prepare('DELETE FROM certifications WHERE id=?')->execute([$id]);
        ok(['deleted' => true]);
    }
}
