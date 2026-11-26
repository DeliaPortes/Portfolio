<?php
function project_row(array $r, PDO $pdo, bool $images = true): array {
    $r['technologies'] = json_decode($r['technologies'] ?: '[]', true) ?: [];
    $r['features'] = json_decode($r['features'] ?: '[]', true) ?: [];
    if ($images) {
        $s = $pdo->prepare('SELECT id,image_url,caption FROM project_images WHERE project_id=? ORDER BY sort_order,id');
        $s->execute([$r['id']]);
        $r['images'] = $s->fetchAll();
    }
    return $r;
}
function project_input(array $d): array {
    $e = [];
    $title = str_field($d, 'title', 150, true, $e);
    $sub = str_field($d, 'subtitle', 255, false, $e);
    $desc = str_field($d, 'description', 5000, true, $e);
    $role = str_field($d, 'role', 255, true, $e);
    $gh = url_field($d, 'github_url', $e); $demo = url_field($d, 'demo_url', $e);
    require_valid($e);
    return [$title, $sub, $desc, $role, list_field($d, 'technologies'), list_field($d, 'features'), $gh, $demo, (int)($d['sort_order'] ?? 0)];
}
function slugify(string $t): string { $s = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($t)), '-'); return $s ?: 'project'; }

function handle(string $m, ?string $sub): void {
    $pdo = db();
    $id = (int)($_GET['id'] ?? 0);
    if ($m === 'GET') {
        if ($sub !== null && !ctype_digit($sub)) { // by slug
            $s = $pdo->prepare('SELECT * FROM projects WHERE slug=?'); $s->execute([$sub]);
            $r = $s->fetch(); if (!$r) fail('Project not found.', 404);
            ok(project_row($r, $pdo));
        }
        if ($id) {
            $s = $pdo->prepare('SELECT * FROM projects WHERE id=?'); $s->execute([$id]);
            $r = $s->fetch(); if (!$r) fail('Project not found.', 404);
            ok(project_row($r, $pdo));
        }
        $rows = $pdo->query('SELECT * FROM projects ORDER BY sort_order,id')->fetchAll();
        ok(array_map(fn($r) => project_row($r, $pdo), $rows));
    }
    require_admin();
    if ($m === 'POST' && $sub === 'images') { // POST /projects/images  (multipart: project_id, file, caption)
        $pid = (int)($_POST['project_id'] ?? 0);
        $c = $pdo->prepare('SELECT id FROM projects WHERE id=?'); $c->execute([$pid]);
        if (!$c->fetch()) fail('Project not found.', 404);
        $u = handle_upload('file', 'image', 'projects');
        $pdo->prepare('INSERT INTO project_images (project_id,image_url,caption) VALUES (?,?,?)')->execute([$pid, $u['url'], mb_substr(trim($_POST['caption'] ?? ''), 0, 255) ?: null]);
        ok(['id' => (int)$pdo->lastInsertId(), 'image_url' => $u['url']], 201);
    }
    if ($m === 'DELETE' && $sub === 'images') {
        $iid = (int)($_GET['image_id'] ?? 0);
        $pdo->prepare('DELETE FROM project_images WHERE id=?')->execute([$iid]);
        ok(['deleted' => true]);
    }
    if ($m === 'POST' && $sub === null) {
        $in = project_input(body());
        $slug = slugify($in[0]); $base = $slug; $n = 1;
        $c = $pdo->prepare('SELECT 1 FROM projects WHERE slug=?');
        while (true) { $c->execute([$slug]); if (!$c->fetch()) break; $slug = $base . '-' . (++$n); }
        $pdo->prepare('INSERT INTO projects (slug,title,subtitle,description,role,technologies,features,github_url,demo_url,sort_order) VALUES (?,?,?,?,?,?,?,?,?,?)')
            ->execute([$slug, ...$in]);
        ok(['id' => (int)$pdo->lastInsertId(), 'slug' => $slug], 201);
    }
    if ($m === 'PUT' && $id) {
        $in = project_input(body());
        $pdo->prepare('UPDATE projects SET title=?,subtitle=?,description=?,role=?,technologies=?,features=?,github_url=?,demo_url=?,sort_order=? WHERE id=?')->execute([...$in, $id]);
        ok(['updated' => true]);
    }
    if ($m === 'DELETE' && $id) {
        $pdo->prepare('DELETE FROM projects WHERE id=?')->execute([$id]);
        ok(['deleted' => true]);
    }
}
