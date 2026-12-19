<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$products = load_catalog_products();
$savedReviews = read_json_file(SKY_STORAGE_DIR . DIRECTORY_SEPARATOR . 'reviews.json', []);

// Attach live user-submitted reviews to each product
foreach ($products as &$p) {
    $pid = $p['id'] ?? '';
    if ($pid !== '' && isset($savedReviews[$pid]) && is_array($savedReviews[$pid])) {
        $p['reviews'] = array_merge($savedReviews[$pid], $p['reviews'] ?? []);
        $p['reviewsCount'] = max((int)($p['reviewsCount'] ?? 0), count($p['reviews']));
    }
}
unset($p);

// Single product lookup
$id = clean_str($_GET['id'] ?? '', 120);
if ($id !== '') {
    foreach ($products as $p) {
        if (($p['id'] ?? '') === $id) {
            json_response(['success' => true, 'product' => $p]);
        }
    }
    json_response(['success' => false, 'message' => 'Product not found'], 404);
}

// Collection filters
$category  = strtolower(clean_str($_GET['category'] ?? 'all', 60));
$brand     = strtolower(clean_str($_GET['brand'] ?? 'all', 60));
$condition = strtolower(clean_str($_GET['condition'] ?? 'all', 60));
$q         = strtolower(clean_str($_GET['q'] ?? '', 120));
$maxPrice  = isset($_GET['maxPrice']) ? (float)$_GET['maxPrice'] : 0.0;
$sort      = strtolower(clean_str($_GET['sort'] ?? '', 30));

$filtered = array_values(array_filter($products, static function (array $p) use ($category, $brand, $condition, $q, $maxPrice): bool {
    if ($category !== '' && $category !== 'all') {
        if ($category === 'deals') {
            if (empty($p['isFlashDeal']) && (int)($p['discount'] ?? 0) < 10) {
                return false;
            }
        } elseif ($category === 'budget') {
            if ((float)($p['price'] ?? 0) >= 1000000) {
                return false;
            }
        } elseif ($category === 'apple') {
            if (strtolower((string)($p['brand'] ?? '')) !== 'apple') {
                return false;
            }
        } else {
            $pCat = strtolower((string)($p['category'] ?? ''));
            $pSub = strtolower((string)($p['subcategory'] ?? ''));
            if ($pCat !== $category && $pSub !== $category) {
                return false;
            }
        }
    }

    if ($brand !== '' && $brand !== 'all') {
        if (strtolower((string)($p['brand'] ?? '')) !== $brand) {
            return false;
        }
    }

    if ($condition !== '' && $condition !== 'all') {
        if (!str_contains(strtolower((string)($p['condition'] ?? '')), $condition)) {
            return false;
        }
    }

    if ($maxPrice > 0 && (float)($p['price'] ?? 0) > $maxPrice) {
        return false;
    }

    if ($q !== '') {
        $haystack = strtolower(
            ($p['title'] ?? '') . ' ' .
            ($p['brand'] ?? '') . ' ' .
            ($p['categoryLabel'] ?? '') . ' ' .
            ($p['description'] ?? '')
        );
        if (!str_contains($haystack, $q)) {
            return false;
        }
    }

    return true;
}));

// Sorting
if ($sort === 'price-asc') {
    usort($filtered, static fn(array $a, array $b): int => ($a['price'] ?? 0) <=> ($b['price'] ?? 0));
} elseif ($sort === 'price-desc') {
    usort($filtered, static fn(array $a, array $b): int => ($b['price'] ?? 0) <=> ($a['price'] ?? 0));
} elseif ($sort === 'discount') {
    usort($filtered, static fn(array $a, array $b): int => ($b['discount'] ?? 0) <=> ($a['discount'] ?? 0));
} elseif ($sort === 'rating') {
    usort($filtered, static fn(array $a, array $b): int => ($b['rating'] ?? 0) <=> ($a['rating'] ?? 0));
}

json_response([
    'success'  => true,
    'count'    => count($filtered),
    'products' => $filtered,
]);
