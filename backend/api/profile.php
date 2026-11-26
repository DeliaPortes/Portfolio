<?php
function handle(string $m, ?string $sub): void {
    $pdo = db();
    if ($m === 'GET') {
        $p = $pdo->query('SELECT full_name,title,headline,about,location,email,profile_photo_url,uniform_photo_url FROM profile WHERE id=1')->fetch() ?: null;
        $links = $pdo->query('SELECT platform,url FROM social_links ORDER BY platform')->fetchAll();
        ok(['profile' => $p, 'links' => $links]);
    }
    require_admin();
    if ($m === 'PUT') {
        $d = body(); $e = [];
        $name = str_field($d, 'full_name', 150, true, $e);
        $title = str_field($d, 'title', 190, true, $e);
        $headline = str_field($d, 'headline', 500, false, $e);
        $about = str_field($d, 'about', 5000, false, $e);
        $loc = str_field($d, 'location', 190, false, $e);
        $email = str_field($d, 'email', 190, false, $e);
        if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) $e['email'] = 'Enter a valid email address.';
        $gh = url_field($d, 'github', $e); $li = url_field($d, 'linkedin', $e);
        require_valid($e);
        $pdo->prepare('INSERT INTO profile (id,full_name,title,headline,about,location,email) VALUES (1,?,?,?,?,?,?)
          ON DUPLICATE KEY UPDATE full_name=VALUES(full_name),title=VALUES(title),headline=VALUES(headline),about=VALUES(about),location=VALUES(location),email=VALUES(email)')
            ->execute([$name, $title, $headline, $about, $loc, $email]);
        foreach (['github' => $gh, 'linkedin' => $li] as $platform => $url) {
            if ($url) $pdo->prepare('INSERT INTO social_links (platform,url) VALUES (?,?) ON DUPLICATE KEY UPDATE url=VALUES(url)')->execute([$platform, $url]);
            elseif (array_key_exists($platform, $d)) $pdo->prepare('DELETE FROM social_links WHERE platform=?')->execute([$platform]);
        }
        ok(['updated' => true]);
    }
    if ($m === 'POST' && $sub === 'photo') {
        $which = $_POST['which'] ?? '';
        if (!in_array($which, ['profile', 'uniform'], true)) fail('Choose which photo to replace.', 422);
        $u = handle_upload('file', 'image', 'photos');
        $col = $which === 'profile' ? 'profile_photo_url' : 'uniform_photo_url';
        $pdo->prepare("UPDATE profile SET $col=? WHERE id=1")->execute([$u['url']]);
        ok(['url' => $u['url']]);
    }
}
