<?php
function handle(string $m, ?string $sub): void {
    $pdo = db(); $id = (int)($_GET['id'] ?? 0);
    if ($m === 'POST' && $sub === null) { // public contact form
        $d = body(); $e = [];
        if (!empty($d['website'])) ok(['received' => true], 201); // honeypot: pretend success
        $name = str_field($d, 'full_name', 150, true, $e);
        $email = str_field($d, 'email', 190, true, $e);
        if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) $e['email'] = 'Enter a valid email address.';
        $subject = str_field($d, 'subject', 190, true, $e);
        $msg = str_field($d, 'message', 3000, true, $e);
        if ($msg && mb_strlen($msg) < 10) $e['message'] = 'Write at least 10 characters.';
        if ($msg && preg_match_all('#https?://#i', $msg) > 2) $e['message'] = 'Please include at most two links.';
        require_valid($e);
        $ip = ip_hash();
        $c = $pdo->prepare('SELECT COUNT(*) FROM contact_messages WHERE ip_hash=? AND created_at > (NOW() - INTERVAL 1 HOUR)');
        $c->execute([$ip]);
        if ((int)$c->fetchColumn() >= 3) fail('You have sent several messages recently. Try again later.', 429);
        $pdo->prepare('INSERT INTO contact_messages (full_name,email,subject,message,ip_hash) VALUES (?,?,?,?,?)')->execute([$name, $email, $subject, $msg, $ip]);
        ok(['received' => true], 201);
    }
    require_admin();
    if ($m === 'GET') ok($pdo->query('SELECT id,full_name,email,subject,message,is_read,created_at FROM contact_messages ORDER BY created_at DESC LIMIT 500')->fetchAll());
    if ($m === 'PUT' && $id) { // mark read/unread
        $d = body();
        $pdo->prepare('UPDATE contact_messages SET is_read=? WHERE id=?')->execute([empty($d['is_read']) ? 0 : 1, $id]);
        ok(['updated' => true]);
    }
    if ($m === 'DELETE' && $id) { $pdo->prepare('DELETE FROM contact_messages WHERE id=?')->execute([$id]); ok(['deleted' => true]); }
}
