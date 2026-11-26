<?php
function edu_input(array $d): array {
    $e = [];
    $school = str_field($d, 'school', 190, true, $e);
    $prog = str_field($d, 'program', 190, true, $e);
    $period = str_field($d, 'period', 60, true, $e);
    $det = str_field($d, 'details', 2000, false, $e);
    require_valid($e);
    return [$school, $prog, $period, $det, (int)($d['sort_order'] ?? 0)];
}
function handle(string $m, ?string $sub): void {
    $pdo = db(); $id = (int)($_GET['id'] ?? 0);
    if ($m === 'GET') ok($pdo->query('SELECT id,school,program,period,details,sort_order FROM education ORDER BY sort_order,id')->fetchAll());
    require_admin();
    if ($m === 'POST') { $pdo->prepare('INSERT INTO education (school,program,period,details,sort_order) VALUES (?,?,?,?,?)')->execute(edu_input(body())); ok(['id' => (int)$pdo->lastInsertId()], 201); }
    if ($m === 'PUT' && $id) { $pdo->prepare('UPDATE education SET school=?,program=?,period=?,details=?,sort_order=? WHERE id=?')->execute([...edu_input(body()), $id]); ok(['updated' => true]); }
    if ($m === 'DELETE' && $id) { $pdo->prepare('DELETE FROM education WHERE id=?')->execute([$id]); ok(['deleted' => true]); }
}
