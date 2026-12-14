'use client';

import React, { useEffect, useState } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import { useI18n } from '@/lib/i18n';
import { db, storage } from '@/lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';

interface Product {
  id: string;
  slug: string;
  name: string;
  nameHi?: string;
  description: string;
  descriptionHi?: string;
  price: number;
  categoryIds: string[];
  stock: number;
  image?: string;
  imageStoragePath?: string;
  visible: boolean;
  featured: boolean;
  allergens?: string[];
}

interface Category {
  id: string;
  name: string;
  nameHi?: string;
}

const emptyProduct: Omit<Product, 'id'> = {
  slug: '',
  name: '',
  description: '',
  price: 0,
  categoryIds: [],
  stock: 0,
  visible: true,
  featured: false,
};

export default function AdminProductsPage() {
  const { t, lang } = useI18n();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<Omit<Product, 'id'>>(emptyProduct);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      query(collection(db, 'products'), orderBy('name')),
      (snap) => {
        const productsData: Product[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          productsData.push({
            id: doc.id,
            slug: data.slug,
            name: data.name,
            nameHi: data.nameHi,
            description: data.description,
            descriptionHi: data.descriptionHi,
            price: data.price,
            categoryIds: data.categoryIds || [],
            stock: data.stock,
            image: data.image,
            imageStoragePath: data.imageStoragePath,
            visible: data.visible !== false,
            featured: data.featured === true,
            allergens: data.allergens,
          });
        });
        setProducts(productsData);
        setLoading(false);
      }
    );

    const unsubscribeCategories = onSnapshot(
      collection(db, 'categories'),
      (snap) => {
        const categoriesData: Category[] = [];
        snap.forEach((doc) => {
          const data = doc.data();
          categoriesData.push({
            id: doc.id,
            name: data.name,
            nameHi: data.nameHi,
          });
        });
        setCategories(categoriesData);
      }
    );

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, []);

  const startCreate = () => {
    setForm(emptyProduct);
    setImageFile(null);
    setIsCreating(true);
    setEditing(null);
  };

  const startEdit = (product: Product) => {
    const { id: _id, ...rest } = product;
    void _id;
    setForm(rest);
    setImageFile(null);
    setEditing(product);
    setIsCreating(false);
  };

  const cancelEdit = () => {
    setEditing(null);
    setIsCreating(false);
    setForm(emptyProduct);
    setImageFile(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let imageUrl = form.image;
      let imageStoragePath = form.imageStoragePath;

      // Upload new image if selected
      if (imageFile) {
        const path = `products/${form.slug || editing?.slug}-${Date.now()}`;
        const storageRef = ref(storage, path);
        await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(storageRef);
        imageStoragePath = path;
      }

      const data = {
        ...form,
        image: imageUrl,
        imageStoragePath,
      };

      if (editing) {
        await updateDoc(doc(db, 'products', editing.id), data);
      } else {
        await addDoc(collection(db, 'products'), {
          ...data,
          createdAt: serverTimestamp(),
        });
      }
      cancelEdit();
    } catch (error) {
      console.error('Failed to save product:', error);
      alert(t.admin.products?.errors?.saveFailed || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        visible: !product.visible,
      });
    } catch (error) {
      console.error('Failed to toggle visibility:', error);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        featured: !product.featured,
      });
    } catch (error) {
      console.error('Failed to toggle featured:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      // Delete image from storage if exists
      if (deleteTarget.imageStoragePath) {
        try {
          await deleteObject(ref(storage, deleteTarget.imageStoragePath));
        } catch (err) {
          console.warn('Could not delete image:', err);
        }
      }
      await deleteDoc(doc(db, 'products', deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error('Failed to delete product:', error);
      alert(t.admin.products?.errors?.deleteFailed || 'Failed to delete product.');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `${siteConfig.cafe.fulfilment.currencySymbol}${amount.toLocaleString('en-IN')}`;
  };

  const categoryName = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return id;
    return lang === 'hi' && cat.nameHi ? cat.nameHi : cat.name;
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-paper text-ink">
        <div className="flex-1 flex items-center justify-center">
          <p className="font-body text-cocoa animate-pulse">{t.admin.common.loading}</p>
        </div>
      </main>
    );
  }

  const isEditing = editing !== null || isCreating;

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-2xl font-semibold text-ink">
            {t.admin.nav.products}
          </h1>
          {!isEditing && (
            <button
              onClick={startCreate}
              className="px-4 py-2 bg-saffron text-paper font-body text-sm font-medium rounded-lg hover:bg-saffron/90 transition-colors"
            >
              {t.admin.products?.newProduct || 'New product'}
            </button>
          )}
        </div>

        {/* Editor form */}
        {isEditing && (
          <section className="bg-cream rounded-xl border border-cocoa/20 p-6 mb-8">
            <h2 className="font-display text-lg font-semibold text-ink mb-4">
              {editing
                ? t.admin.products?.editProduct || 'Edit product'
                : t.admin.products?.newProduct || 'New product'}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.name || 'Name (English)'}
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.nameHi || 'Name (Hindi)'}
                </label>
                <input
                  type="text"
                  value={form.nameHi || ''}
                  onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.slug || 'Slug (URL)'}
                </label>
                <input
                  type="text"
                  value={form.slug}
                  disabled={editing !== null}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron disabled:opacity-50"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.description || 'Description (English)'}
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.descriptionHi || 'Description (Hindi)'}
                </label>
                <textarea
                  value={form.descriptionHi || ''}
                  onChange={(e) => setForm({ ...form, descriptionHi: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.price || `Price (${siteConfig.cafe.fulfilment.currencySymbol})`}
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div>
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.stock || 'Stock'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-paper border border-cocoa/20 rounded-lg font-body text-sm focus:outline-none focus:ring-2 focus:ring-saffron"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.categories || 'Categories'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const selected = form.categoryIds.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setForm({
                            ...form,
                            categoryIds: selected
                              ? form.categoryIds.filter((c) => c !== cat.id)
                              : [...form.categoryIds, cat.id],
                          });
                        }}
                        className={`px-3 py-1.5 font-body text-xs rounded-full border transition-colors ${
                          selected
                            ? 'bg-saffron text-paper border-saffron'
                            : 'bg-paper text-cocoa border-cocoa/20 hover:bg-saffron/10'
                        }`}
                      >
                        {lang === 'hi' && cat.nameHi ? cat.nameHi : cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block font-body text-xs text-cocoa mb-1">
                  {t.admin.products?.form?.image || 'Image'}
                </label>
                {form.image && !imageFile && (
                  <div className="mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.image}
                      alt={form.name}
                      className="w-32 h-32 object-cover rounded-lg border border-cocoa/20"
                    />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="font-body text-sm text-cocoa file:mr-3 file:px-3 file:py-1.5 file:bg-paper file:border file:border-cocoa/20 file:rounded-lg file:font-body file:text-xs file:text-ink"
                />
              </div>
              <div className="md:col-span-2 flex gap-6">
                <label className="flex items-center gap-2 font-body text-sm">
                  <input
                    type="checkbox"
                    checked={form.visible}
                    onChange={(e) => setForm({ ...form, visible: e.target.checked })}
                    className="accent-saffron"
                  />
                  {t.admin.products?.form?.visible || 'Visible on shop'}
                </label>
                <label className="flex items-center gap-2 font-body text-sm">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-saffron"
                  />
                  {t.admin.products?.form?.featured || 'Featured'}
                </label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.slug}
                className="px-6 py-2 bg-saffron text-paper font-body text-sm font-medium rounded-lg hover:bg-saffron/90 transition-colors disabled:opacity-50"
              >
                {saving ? t.admin.common.saving : t.admin.common.save}
              </button>
              <button
                onClick={cancelEdit}
                className="px-6 py-2 border border-cocoa/20 text-ink font-body text-sm font-medium rounded-lg hover:bg-ink/5 transition-colors"
              >
                {t.admin.common.cancel}
              </button>
            </div>
          </section>
        )}

        {/* Products table */}
        <div className="bg-cream rounded-xl border border-cocoa/20 overflow-hidden">
          {products.length === 0 ? (
            <div className="p-8 text-center text-cocoa font-body">
              {t.admin.common.empty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-ink/5">
                  <tr>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.products?.table?.product || 'Product'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.products?.table?.categories || 'Categories'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.products?.table?.price || 'Price'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.products?.table?.stock || 'Stock'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.products?.table?.visible || 'Visible'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.products?.table?.featured || 'Featured'}
                    </th>
                    <th className="px-4 py-3 text-left font-body text-xs uppercase tracking-wide text-cocoa">
                      {t.admin.common.actions || 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cocoa/10">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-saffron/5 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.image && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={product.image}
                              alt=""
                              className="w-10 h-10 object-cover rounded-lg"
                            />
                          )}
                          <div>
                            <p className="font-body text-sm font-medium text-ink">
                              {lang === 'hi' && product.nameHi ? product.nameHi : product.name}
                            </p>
                            <p className="font-body text-xs text-cocoa">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-body text-xs text-cocoa">
                        {product.categoryIds.map((id) => categoryName(id)).join(', ') || '—'}
                      </td>
                      <td className="px-4 py-3 font-body text-sm text-ink font-medium">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-body text-sm font-medium ${
                            product.stock === 0
                              ? 'text-red-600'
                              : product.stock <= 5
                                ? 'text-saffron'
                                : 'text-ink'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleVisible(product)}
                          className={`relative w-10 h-5 rounded-full transition-colors ${
                            product.visible ? 'bg-leaf' : 'bg-cocoa/30'
                          }`}
                          aria-label={t.admin.products?.table?.visible || 'Visible'}
                        >
                          <span
                            className={`absolute top-0.5 w-4 h-4 bg-paper rounded-full transition-all ${
                              product.visible ? 'left-5' : 'left-0.5'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleFeatured(product)}
                          className={`relative w-10 h-5 rounded-full transition-colors ${
                            product.featured ? 'bg-saffron' : 'bg-cocoa/30'
                          }`}
                          aria-label={t.admin.products?.table?.featured || 'Featured'}
                        >
                          <span
                            className={`absolute top-0.5 w-4 h-4 bg-paper rounded-full transition-all ${
                              product.featured ? 'left-5' : 'left-0.5'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEdit(product)}
                            className="font-body text-sm text-saffron hover:underline"
                          >
                            {t.admin.common.edit}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="font-body text-sm text-red-600 hover:underline"
                          >
                            {t.admin.common.delete}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Delete confirmation */}
        {deleteTarget && (
          <div className="fixed inset-0 bg-ink/40 flex items-center justify-center p-5 z-50">
            <div className="bg-paper rounded-xl border border-cocoa/20 p-6 max-w-sm w-full">
              <h3 className="font-display text-lg font-semibold text-ink mb-2">
                {t.admin.products?.deleteTitle || 'Delete product'}
              </h3>
              <p className="font-body text-sm text-cocoa mb-6">
                {t.admin.products?.deleteConfirm || 'Delete'} &ldquo;{deleteTarget.name}&rdquo;?{' '}
                {t.admin.products?.deleteWarning || 'This cannot be undone.'}
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 border border-cocoa/20 text-ink font-body text-sm rounded-lg hover:bg-ink/5"
                >
                  {t.admin.common.cancel}
                </button>
                <button
                  onClick={handleDelete}
                  disabled={saving}
                  className="px-4 py-2 bg-red-600 text-paper font-body text-sm rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {t.admin.common.delete}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}