<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Rute Katalog Utama (mendukung parameter query opsional ?q=)
Route::get('/', function (Request $request) {
  return Inertia::render('catalog', [
    'initialQuery' => $request->query('q', ''),
  ]);
})->name('catalog');

// Rute Detail Produk (meneruskan slug produk)
Route::get('/product/{slug}', function (string $slug) {
    return Inertia::render('product-detail', [
        'slug' => $slug,
    ]);
})->name('product.detail');

// Rute Perbandingan Produk
Route::get('/compare', function () {
    return Inertia::render('compare');
})->name('compare');