<?php
require __DIR__ . '/inc/layout.php';

$all = items('projects');
$slug = (string)($_GET['section'] ?? '');
$current = WORK_SECTIONS[$slug] ?? null;
if ($slug !== '' && !$current) {
    header('Location: ' . url('portfolio'), true, 302);
    exit;
}
$name = setting('site_name', 'Dakpion IMC');
$parent = $current ? ($current['parent'] ?? $slug) : '';

// Which sections each project is in
$in = [];
$count = [];
foreach (WORK_SECTIONS as $k => $s) {
    foreach (section_projects($all, $s) as $p) $in[$p['id']][] = $k;
    $count[$k] = count(section_projects($all, $s));
}
// Spread websites, videos and designs evenly, so "All work" shows the whole range from the first screen
$groups = [];
foreach ($all as $p) $groups[$in[$p['id']][0] ?? ''][] = $p;
$mixed = [];
foreach (array_values($groups) as $g => $list) {
    foreach ($list as $i => $p) $mixed[] = [($i + .5) / count($list) + $g / 1000, $p];
}
usort($mixed, fn($a, $b) => $a[0] <=> $b[0]);
$projects = array_column($mixed, 1);
$shown = $current ? $count[$slug] : count($all);

$head = fn(?array $s) => $s ? e($s['label']) . ' <span class="hl">work.</span>' : heading(t('work', 'hero_title'));
$title = fn(?array $s) => $s ? $s['label'] . ' Portfolio — ' . $name : t('work', 'seo_title');
$tab = function (string $k, ?array $s, int $n, bool $on) use ($head, $title, $parent) {
    return sprintf('<a href="%s" data-key="%s" data-parent="%s" data-title="%s" data-h1="%s" data-crumb="%s"%s>%s<i>%d</i></a>',
        e(url($k ? "portfolio/$k" : 'portfolio')), e($k), e($s['parent'] ?? ''), e($title($s)), e($head($s)), e($s['label'] ?? 'Work'),
        $on ? ' class="on" aria-current="page"' : '', e($s ? (!empty($s['parent']) ? $s['label'] : $s['label']) : 'All work'), $n);
};

page_start('work', $current ? [
    'title' => $title($current),
    'desc' => $current['label'] . ' work by ' . $name . '.',
    'path' => 'portfolio/' . $slug,
] : []);
page_hero($current ? $current['label'] : 'Work', 'Our work', $head($current), t('work', 'hero_lead'));
?>

<section class="section wk-section">
  <div class="container">
    <div class="wk-bar">
      <nav class="wk-tabs" aria-label="Work sections">
        <?= $tab('', null, count($all), !$current) ?>
<?php foreach (WORK_SECTIONS as $k => $s) if (empty($s['parent']) && (!empty($s['always']) || $count[$k] || $k === $slug)) echo $tab($k, $s, $count[$k], $k === $parent); ?>
      </nav>
<?php foreach (WORK_SECTIONS as $top => $ts):
    $kids = array_filter(WORK_SECTIONS, fn($s, $k) => ($s['parent'] ?? '') === $top && ($count[$k] || $k === $slug), ARRAY_FILTER_USE_BOTH);
    if (!$kids) continue; ?>
      <nav class="wk-sub" aria-label="<?= e($ts['label']) ?> types" data-for="<?= e($top) ?>"<?= $parent === $top ? '' : ' hidden' ?>>
        <?php foreach ($kids as $k => $s) echo $tab($k, $s, $count[$k], $k === $slug); ?>
      </nav>
<?php endforeach; ?>
    </div>

    <div class="wk-empty"<?= $shown ? ' hidden' : '' ?>>
      <p class="lead">New samples are being added. Ask us and we will send you recent work.</p>
      <a class="btn btn--grey btn--lg" href="<?= url('contact') ?>">Ask for samples <?= icon('arrow-ur') ?></a>
    </div>

    <div class="wk-grid<?= $slug === 'software' ? ' is-soft' : '' ?>">
<?php foreach ($projects as $p):
    $film = preg_match('~^assets/media/[\w.-]+\.mp4$~', (string)$p['video']) ? url($p['video']) : '';
    $site = $film ? '' : safe_url($p['video']);
    $img = $p['image'] ? media_url($p['image']) : '';
    $isArt = !$site && $img;
    $kind = $film ? 'video' : ($isArt ? 'image' : 'site');
    // Videos and designs keep their own shape; website screenshots share one
    $size = $isArt && is_file(ROOT_DIR . '/' . $p['image']) ? getimagesize(ROOT_DIR . '/' . $p['image']) : null;
    [$w, $h] = $size ?: [3, 2];
    $sections = $in[$p['id']] ?? [];
    $label = PROJECT_TYPES[$p['type']] ?? $p['kind'];
    $href = $film ?: ($site ?: ($img ?: url('contact'))); ?>
      <a class="wk wk--<?= $kind ?><?= $p['type'] === 'software' ? ' wk--soft' : '' ?>" href="<?= e($href) ?>"<?= $site ? ' target="_blank" rel="noopener"' : '' ?>
         data-sec="<?= e(implode(' ', $sections)) ?>" data-kind="<?= $kind ?>" data-poster="<?= e($img) ?>" data-title="<?= e($p['title']) ?>" data-note="<?= e($p['summary']) ?>" data-label="<?= e($label) ?>"
         data-cursor="<?= $film ? 'Play' : 'View' ?>"<?= !$current || in_array($slug, $sections, true) ? '' : ' hidden' ?>>
        <span class="wk-media" style="aspect-ratio:<?= (int)$w ?>/<?= (int)$h ?>">
<?php if ($img): ?>          <img src="<?= e($img) ?>" alt="" loading="lazy" width="<?= (int)$w ?>" height="<?= (int)$h ?>">
<?php else: ?>          <span class="wk-blank"><?= e($p['title']) ?></span>
<?php endif; ?>
<?php if ($film): ?>          <span class="wk-play" aria-hidden="true"></span>
<?php endif; ?>
        </span>
<?php if ($p['type'] === 'software'): ?>
        <span class="wk-cap"><b><?= e($p['title']) ?></b><span><?= e($p['summary']) ?></span></span>
<?php else: ?>
        <span class="wk-cap"><b><?= e($p['title']) ?></b><span><?= e($label) ?></span></span>
<?php endif; ?>
      </a>
<?php endforeach; ?>
    </div>
    <p class="wk-more" hidden><button type="button" class="btn btn--line btn--lg">Show more work</button></p>
  </div>
</section>

<dialog class="wk-view" aria-label="Work viewer" data-lenis-prevent>
  <button type="button" class="wk-x" aria-label="Close">&times;</button>
  <button type="button" class="wk-nav wk-prev" aria-label="Previous"><?= icon('arrow-ur') ?></button>
  <figure>
    <div class="wk-stage"></div>
    <figcaption>
      <div><b></b><span></span></div>
      <a class="btn btn--lime wk-visit" target="_blank" rel="noopener">Visit website <?= icon('arrow-ur') ?></a>
      <a class="btn btn--lime wk-ask" href="<?= url('contact') ?>">Get one like this <?= icon('arrow-ur') ?></a>
      <em></em>
    </figcaption>
  </figure>
  <button type="button" class="wk-nav wk-next" aria-label="Next"><?= icon('arrow-ur') ?></button>
</dialog>
<script src="<?= asset('assets/js/work.js') ?>" defer></script>

<?php cta_section('work'); ?>

<?php if ($wall = client_flips(10)): ?>
<section class="section cl-section">
  <div class="container">
    <header class="cl-head"><h2>Brands that trust us</h2><p>Some of the teams we have worked with.</p></header>
    <?= $wall ?>
  </div>
</section>
<?php endif; ?>
<?php page_end();
