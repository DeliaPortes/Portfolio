<?php
function handle(string $m, ?string $sub): void {
    start_session();
    if ($sub === 'me' && $m === 'GET') {
        if (empty($_SESSION['admin_id'])) fail('Not signed in.', 401);
        ok(['email' => $_SESSION['admin_email']]);
    }
    if ($sub === 'logout' && $m === 'POST') {
        csrf_guard();
        $_SESSION = [];
        session_destroy();
        ok(['loggedOut' => true]);
    }
    if ($sub === 'login' && $m === 'POST') {
        csrf_guard();
        $d = body(); $pdo = db(); $ip = ip_hash();
        $n = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip_hash=? AND created_at > (NOW() - INTERVAL 15 MINUTE)');
        $n->execute([$ip]);
        if ((int)$n->fetchColumn() >= 5) fail('Too many attempts. Try again in 15 minutes.', 429);
        $email = strtolower(trim((string)($d['email'] ?? ''))); $pass = (string)($d['password'] ?? '');
        $s = $pdo->prepare('SELECT id,email,password_hash FROM admins WHERE email=?');
        $s->execute([$email]);
        $row = $s->fetch();
        // Always run password_verify to keep timing similar whether or not the email exists.
        $hash = $row['password_hash'] ?? '$2y$10$usesomesillystringforsaltoOcYb1o6v1o7uZ5aG5k0r0r0r0r0r0';
        if (!password_verify($pass, $hash) || !$row) {
            $pdo->prepare('INSERT INTO login_attempts (ip_hash) VALUES (?)')->execute([$ip]);
            fail('Incorrect email or password.', 401);
        }
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int)$row['id']; $_SESSION['admin_email'] = $row['email'];
        $pdo->prepare('DELETE FROM login_attempts WHERE ip_hash=?')->execute([$ip]);
        ok(['email' => $row['email']]);
    }
}
