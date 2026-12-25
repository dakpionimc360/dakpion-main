<?php
require __DIR__ . '/inc/layout.php';

$services = items('services');
$featured = items('projects', 'featured', 5);
$quotes = items('testimonials');
$clients = items('clients');
$process = items('process');
$latest = posts(3);
// Hero: our motion reel of all services, or a video uploaded in Admin → Pages → Home
$custom = t('home', 'reel_video');
$reelDesk = $custom ? [[media_url($custom), str_ends_with($custom, '.webm') ? 'video/webm' : 'video/mp4']]
    : [[url('assets/video/dakpion-reel.webm'), 'video/webm'], [url('assets/video/dakpion-reel.mp4'), 'video/mp4']];
$reelMob = $custom ? $reelDesk : [[url('assets/video/dakpion-reel-portrait.mp4'), 'video/mp4']]; // 4:5 cut for phones
$poster = $custom ? '' : url('assets/video/dakpion-reel-poster.jpg');
$sources = fn(array $list) => e(json_encode($list, JSON_UNESCAPED_SLASHES));

page_start('home');
?>

<section class="hero hero--video">
  <h1 class="sr-only"><?= e(t('home', 'hero_h1')) ?></h1>
  <div class="hv-frame<?= $custom ? '' : ' hv-frame--portrait' ?>">
    <video autoplay muted loop playsinline preload="auto"<?= $poster ? ' poster="' . $poster . '" data-poster-mobile="' . url('assets/video/dakpion-reel-portrait-poster.jpg') . '"' : '' ?> data-eager data-sources="<?= $sources($reelDesk) ?>" data-sources-mobile="<?= $sources($reelMob) ?>" aria-label="Dakpion IMC — our services in motion"></video>
    <button type="button" class="hv-toggle" aria-label="Pause video" data-video-toggle><i aria-hidden="true"></i></button>
  </div>
</section>

<section class="tapes" aria-hidden="true">
  <div class="tape tape--a"><div class="tape-track"><span>Strategy</span><span>Branding</span><span>Social Media</span><span>Performance</span><span>SEO</span><span>TVC &amp; OVC</span><span>Billboards</span><span>Activation</span></div><div class="tape-track"><span>Strategy</span><span>Branding</span><span>Social Media</span><span>Performance</span><span>SEO</span><span>TVC &amp; OVC</span><span>Billboards</span><span>Activation</span></div></div>
  <div class="tape tape--b"><div class="tape-track"><span>Think 360°</span><span>Create</span><span>Engage</span><span>Measure</span><span>Grow</span><span>Repeat</span><span>Think 360°</span><span>Create</span><span>Engage</span><span>Measure</span><span>Grow</span><span>Repeat</span></div><div class="tape-track"><span>Think 360°</span><span>Create</span><span>Engage</span><span>Measure</span><span>Grow</span><span>Repeat</span><span>Think 360°</span><span>Create</span><span>Engage</span><span>Measure</span><span>Grow</span><span>Repeat</span></div></div>
</section>

<section class="section">
  <div class="container">
    <div class="label" data-reveal>Who we are</div>
    <p class="manifesto"><?= rich(t('home', 'manifesto')) ?></p>
    <div class="manifesto-foot">
      <p data-reveal><?= e(t('home', 'manifesto_foot')) ?></p>
      <a href="<?= url('about') ?>" class="btn-orb" data-magnetic=".4" data-reveal><span>Meet<br>Dakpion<?= icon('arrow-ur') ?></span></a>
    </div>
  </div>
</section>

<?php if ($clients): ?>
<section class="logos" aria-label="Clients">
  <div class="container"><div class="label" data-reveal>Trusted by</div></div>
<?php $reps = max(1, (int)ceil(8 / count($clients))); /* keep the strip full even with only a few logos */ ?>
  <div class="logos-row"><?php for ($k = 0; $k < 2; $k++): ?><div class="logos-track"<?= $k ? ' aria-hidden="true"' : '' ?>><?php for ($r = 0; $r < $reps; $r++): foreach ($clients as $c): ?><span class="logo-item"><img src="<?= e(media_url($c['logo'])) ?>" alt="<?= ($k || $r) ? '' : e($c['name']) ?>" loading="lazy"></span><?php endforeach; endfor; ?></div><?php endfor; ?></div>
</section>
<?php endif; ?>

<section class="hs" id="services">
  <div class="hs-pin">
    <div class="hs-track">
      <div class="hs-intro">
        <div class="label">What we do</div>
        <h2 data-split><?= heading(t('home', 'services_title')) ?></h2>
        <p class="lead"><?= e(t('home', 'services_lead')) ?></p>
      </div>
<?php foreach ($services as $i => $s): ?>
      <a class="svc" href="<?= url('services') ?>#<?= e($s['slug']) ?>" data-cursor="Explore">
        <span class="go"><?= icon('arrow-ur') ?></span>
        <span class="n"><?= sprintf('%02d', $i + 1) ?></span>
<?php if ($art = card_art('svc-' . $s['slug'])): ?>
        <div class="art"><img src="<?= $art ?>" alt="" loading="lazy"><span class="ic"><?= icon($s['icon'] ?: 'target') ?></span></div>
<?php else: ?>
        <span class="ic"><?= icon($s['icon'] ?: 'target') ?></span>
<?php endif; ?>
        <h3><?= e($s['name']) ?></h3>
        <p><?= e($s['short']) ?></p>
        <div class="tags"><?php foreach (tags($s['tags']) as $tg): ?><span class="tag"><?= e($tg) ?></span><?php endforeach; ?></div>
      </a>
<?php endforeach; ?>
      <div class="hs-end"><a href="<?= url('services') ?>" class="btn-orb" data-magnetic=".45"><span>All<br>services<?= icon('arrow-ur') ?></span></a></div>
    </div>
  </div>
</section>

<?php if ($featured): ?>
<section class="section">
  <div class="container">
    <div class="head">
      <div><div class="label" data-reveal>Selected work</div><h2 data-split><?= heading(t('home', 'work_title')) ?></h2></div>
      <a href="<?= url('portfolio') ?>" class="btn btn--line" data-reveal>All work <?= icon('arrow-ur') ?></a>
    </div>
    <div class="spot">
<?php foreach ($featured as $n => $p): $site = safe_url($p['video']); $field = implode(', ', array_filter([$p['industry'], $p['kind']])); ?>
      <article class="spot-p<?= $n ? '' : ' on' ?>">
        <button type="button" class="spot-tab" aria-expanded="<?= $n ? 'false' : 'true' ?>"><span><?= e($p['title']) ?></span></button>
        <a class="spot-shot" href="<?= e($site ?: url('portfolio')) ?>"<?= $site ? ' target="_blank" rel="noopener"' : '' ?> tabindex="-1" aria-hidden="true"><?php if ($p['image']): ?><img src="<?= e(media_url($p['image'])) ?>" alt="" loading="lazy"><?php endif; ?></a>
        <div class="spot-info">
          <div><h3><?= e($p['title']) ?></h3><p><?= e($field) ?></p></div>
          <a class="btn btn--lime" href="<?= e($site ?: url('portfolio')) ?>"<?= $site ? ' target="_blank" rel="noopener"' : '' ?>><?= $site ? 'Visit website' : 'View work' ?> <?= icon('arrow-ur') ?></a>
        </div>
        <i class="spot-bar"></i>
      </article>
<?php endforeach; ?>
    </div>
  </div>
</section>
<?php endif; ?>

<?php stats_section(); ?>

<?php if ($process): ?>
<section class="section">
  <div class="container">
    <div class="head">
      <div><div class="label" data-reveal>How we work</div><h2 data-split><?= heading(t('home', 'process_title')) ?></h2></div>
      <p class="lead" data-reveal><?= e(t('home', 'process_lead')) ?></p>
    </div>
    <div class="stack">
<?php foreach ($process as $i => $st): ?>
      <div class="stack-card" style="--i:<?= $i ?>">
        <span class="sn"><?= sprintf('%02d', $i + 1) ?></span>
        <div><h3><?= e($st['title']) ?></h3><?php if ($art = card_art('process-' . slugify((string)$st['title']))): ?><img class="stack-art" src="<?= $art ?>" alt="" loading="lazy"><?php endif; ?></div>
        <div><p><?= e($st['text']) ?></p><div class="tags"><?php foreach (tags($st['tags']) as $tg): ?><span class="tag"><?= e($tg) ?></span><?php endforeach; ?></div></div>
      </div>
<?php endforeach; ?>
    </div>
  </div>
</section>
<?php endif; ?>

<?php
$crew = items('team');
usort($crew, fn($a, $b) => ((int)$b['home'] <=> (int)$a['home']) ?: ((int)$a['sort'] <=> (int)$b['sort']) ?: ((int)$a['id'] <=> (int)$b['id']));
if ($crew): ?>
<section class="section section--paper round" style="margin:0 clamp(8px,1.4vw,20px)">
  <div class="container">
    <div class="head">
      <div><div class="label" data-reveal>The crew</div><h2 data-split><?= heading(t('home', 'team_title')) ?></h2></div>
      <div class="team-head-actions" data-reveal>
        <button type="button" class="ts-btn ts-prev" aria-label="Previous team member"><?= icon('arrow') ?></button>
        <button type="button" class="ts-btn ts-next" aria-label="Next team member"><?= icon('arrow') ?></button>
        <a href="<?= url('about') ?>#team" class="btn btn--line">Meet the full team <?= icon('arrow-ur') ?></a>
      </div>
    </div>
    <?php team_grid($crew, false, true); ?>
  </div>
</section>
<?php endif; ?>

<?php if ($quotes): ?>
<section class="section">
  <div class="container">
    <div class="head">
      <div><div class="label" data-reveal>Client love</div><h2 data-split><?= heading(t('home', 'quotes_title')) ?></h2></div>
    </div>
  </div>
  <div class="tm" data-reveal><?php for ($k = 0; $k < 2; $k++): ?><div class="tm-track"<?= $k ? ' aria-hidden="true"' : '' ?>><?php foreach ($quotes as $q): ?><figure class="quote"><div class="qm">“</div><blockquote><?= e($q['quote']) ?></blockquote><figcaption class="by"><span class="av"><?= $q['photo'] ? '<img src="' . e(media_url($q['photo'])) . '" alt="" loading="lazy">' : e($q['initials'] ?: initials($q['name'])) ?></span><div><b><?= e($q['name']) ?></b><span><?= e($q['role']) ?></span></div></figcaption></figure><?php endforeach; ?></div><?php endfor; ?></div>
  <?php if (in_array('Client name', array_column($quotes, 'name'), true)) note('Client names, quotes and campaign figures are placeholders — to be replaced with verified case studies.'); ?>
</section>
<?php endif; ?>

<?php if ($latest): ?>
<section class="section">
  <div class="container">
    <div class="head">
      <div><div class="label" data-reveal>Insights</div><h2 data-split><?= heading(t('home', 'blog_title')) ?></h2></div>
      <a href="<?= url('blog') ?>" class="btn btn--line" data-reveal>All posts <?= icon('arrow-ur') ?></a>
    </div>
    <div class="post-grid"><?php foreach ($latest as $p) echo post_card($p); ?></div>
  </div>
</section>
<?php endif; ?>

<?php $faqs = items('faqs'); if ($faqs): ?>
<section class="section">
  <div class="container faq">
    <div>
      <div class="label" data-reveal>FAQ</div>
      <h2 data-split><?= heading(t('home', 'faq_title')) ?></h2>
      <p class="lead" data-reveal><?= e(t('home', 'faq_lead')) ?></p>
    </div>
    <div data-reveal><?php foreach ($faqs as $i => $f): ?><div class="faq-item<?= $i ? '' : ' open' ?>"><button class="faq-q" aria-expanded="<?= $i ? 'false' : 'true' ?>"><?= e($f['question']) ?><span class="pm"><?= icon('plus') ?></span></button><div class="faq-a"><div><p><?= nl2br(e($f['answer'])) ?></p></div></div></div><?php endforeach; ?></div>
  </div>
</section>
<?php endif; ?>

<?php cta_section('home'); ?>

<?php page_end();
