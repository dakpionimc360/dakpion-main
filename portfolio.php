<?php
require __DIR__ . '/inc/layout.php';

$all = items('projects');
$slug = (string)($_GET['section'] ?? '');
$current = WORK_SECTIONS[$slug] ?? null;
if ($slug !== '' && !$current) {
    header('Location: ' . url('portfolio'), true, 302);
    exit;
}
$projects = $current ? section_projects($all, $current) : $all;
$parent = $current ? ($current['parent'] ?? $slug) : '';
$has = fn(array $s) => (bool)section_projects($all, $s);
$pill = fn(string $to, string $label, bool $on) => '<a href="' . e(url($to)) . '"' . ($on ? ' class="active" aria-current="page"' : '') . '>' . e($label) . '</a>';

$name = setting('site_name', 'Dakpion IMC');
page_start('work', $current ? [
    'title' => $current['label'] . ' Portfolio — ' . $name,
    'desc' => $current['label'] . ' work by ' . $name . '.',
    'path' => 'portfolio/' . $slug,
] : []);
page_hero($current ? $current['label'] : 'Work', 'Our work', $current ? e($current['label']) . ' <span class="hl">work.</span>' : heading(t('work', 'hero_title')), t('work', 'hero_lead'));
?>

<section class="section" style="padding-top:0">
  <div class="container">
    <nav class="filter" aria-label="Work sections" data-reveal><?= $pill('portfolio', 'All work', !$current) ?><?php foreach (WORK_SECTIONS as $k => $s) if (empty($s['parent']) && (!empty($s['always']) || $has($s) || $k === $slug)) echo $pill("portfolio/$k", $s['label'], $k === $parent); ?></nav>
<?php if ($parent === 'web-development'): ?>
    <nav class="filter filter--sub" aria-label="Website types" data-reveal><?= $pill('portfolio/web-development', 'All websites', $slug === $parent) ?><?php foreach (WORK_SECTIONS as $k => $s) if (($s['parent'] ?? '') === $parent && ($has($s) || $k === $slug)) echo $pill("portfolio/$k", $s['label'], $k === $slug); ?></nav>
<?php endif; ?>
<?php if (!$projects): ?>
    <p class="lead" data-reveal>New samples are being added. Ask us and we will send you recent work.</p>
    <a class="btn btn--grey btn--lg" href="<?= url('contact') ?>">Ask for samples <?= icon('arrow-ur') ?></a>
<?php endif; ?>
    <div class="work-grid">
<?php foreach ($projects as $p): $link = safe_url($p['video']); ?>
      <a class="work-card" href="<?= e($link ?: url('contact')) ?>"<?= $link ? ' target="_blank" rel="noopener"' : '' ?> data-cursor="View" data-reveal>
        <?= thumb($p) ?>
        <div class="work-info"><span class="m"><?= e($p['kind']) ?></span><h3><?= e($p['title']) ?></h3><p><?= e($p['summary']) ?></p><div class="tags"><?php foreach (tags($p['tags']) as $t): ?><span class="tag"><?= e($t) ?></span><?php endforeach; ?></div></div>
      </a>
<?php endforeach; ?>
    </div>
    <?php if ($projects && !array_filter(array_column($projects, 'type'))) note('Project names and results shown are illustrative placeholders — to be replaced with verified client case studies.'); ?>
  </div>
</section>

<?php cta_section('work'); ?>

<?php page_end();
