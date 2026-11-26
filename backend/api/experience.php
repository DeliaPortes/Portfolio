<?php
function exp_input(array $d): array {
    $e = [];
    $job = str_field($d, 'job_title', 190, true, $e);
    $org = str_field($d, 'organization', 190, true, $e);
    $period = str_field($d, 'period', 80, true, $e);
    $loc = str_field($d, 'location', 190, false, $e);
    $resp = str_field($d, 'responsibilities', 3000, false, $e);
    $skills = str_field($d, 'skills_gained', 500, false, $e);
    require_valid($e);
    return [$job, $org, $period, $loc, $resp, $skills, (int)($d['sort_order'] ?? 0)];
}
function handle(string $m, ?string $sub): void {
    $pdo = db(); $id = (int)($_GET['id'] ?? 0);
    if ($m === 'GET') ok($pdo->query('SELECT id,job_title,organization,period,location,responsibilities,skills_gained,sort_order FROM work_experience ORDER BY sort_order,id')->fetchAll());
    require_admin();
    if ($m === 'POST') { $pdo->prepare('INSERT INTO work_experience (job_title,organization,period,location,responsibilities,skills_gained,sort_order) VALUES (?,?,?,?,?,?,?)')->execute(exp_input(body())); ok(['id' => (int)$pdo->lastInsertId()], 201); }
    if ($m === 'PUT' && $id) { $pdo->prepare('UPDATE work_experience SET job_title=?,organization=?,period=?,location=?,responsibilities=?,skills_gained=?,sort_order=? WHERE id=?')->execute([...exp_input(body()), $id]); ok(['updated' => true]); }
    if ($m === 'DELETE' && $id) { $pdo->prepare('DELETE FROM work_experience WHERE id=?')->execute([$id]); ok(['deleted' => true]); }
}
