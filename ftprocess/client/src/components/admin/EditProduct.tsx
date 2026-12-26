import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import { adminApi } from '../../api/adminApi';
import type { Category } from '../../types';
import { FiUpload, FiX, FiVideo, FiImage, FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import apiClient, { BASE_URL } from '../../api/apiClient';
import { resolveAnyColorHex } from '../../utils/colorHelper';

interface MediaItem {
  type: 'image' | 'video';
  url: string;
  publicId?: string;
  thumbnail?: string;
}

interface VariantColor {
  name: string;
  colorCode: string;
}

interface SizeVariant {
  label: string;
  sellingPrice: string;
  mrp: string;
  stock: string;
  mediaIndices: number[];
  colors: VariantColor[];
  newColorName: string;
  newColorCode: string;
}

interface HighlightItem {
  heading: string;
  detail: string;
}

interface OfferItem {
  title: string;
  description: string;
  badge: string;
}

const EditProduct: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<{ name: string; slug: string }[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    brand: 'KALASHREE HOMZ',
    sellingPrice: '',
    mrp: '',
    description: '',
    category: '',
    subcategory: '',
    stock: '',
    sizes: '',
    color: '',
    returnPolicy: '7 Days Returnable',
    deliveryInfo: 'Free Delivery',
    material: '',
    packContents: '',
    dimensions: '',
    careInstructions: '',
    isActive: true,
  });

  const [sizeVariants, setSizeVariants] = useState<SizeVariant[]>([]);
  const [aboutThisItem, setAboutThisItem] = useState<HighlightItem[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);

  const [existingMedia, setExistingMedia] = useState<MediaItem[]>([]);
  const [mediaToKeep, setMediaToKeep] = useState<string[]>([]);
  const [newMediaFiles, setNewMediaFiles] = useState<File[]>([]);
  const [newMediaPreviews, setNewMediaPreviews] = useState<
    { url: string; type: 'image' | 'video'; name: string }[]
  >([]);

  useEffect(() => {
    fetchData();
    return () => {
      newMediaPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [id]);

  const getImageUrl = (imagePath: string): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('/uploads/')) return `${BASE_URL}${imagePath}`;
    if (imagePath.startsWith('uploads/')) return `${BASE_URL}/${imagePath}`;
    return `${BASE_URL}/uploads/${imagePath}`;
  };

  const fetchData = async () => {
    try {
      const [categoriesData, singleProductRes] = await Promise.all([
        adminApi.getCategories(),
        apiClient.get(`/products/${id}`).catch(() => null),
      ]);

      let product: any =
        singleProductRes?.data?.product ||
        singleProductRes?.data?.data ||
        singleProductRes?.data ||
        null;

      if (!product || !product._id) {
        const productsData = await adminApi.getProducts();
        product = (productsData as any[]).find((p) => p._id === id) || null;
      }

      if (product) {
        const defaultSelling = (product.sellingPrice ?? product.price ?? 0).toString();
        const defaultMrp = (product.mrp ?? product.price ?? 0).toString();
        const defaultStock = (product.stock ?? 0).toString();

        setFormData({
          name: product.name,
          brand: product.brand || 'KALASHREE HOMZ',
          sellingPrice: defaultSelling,
          mrp: defaultMrp,
          description: product.description || '',
          category: typeof product.category === 'object' ? product.category._id : product.category,
          subcategory: product.subcategory || '',
          stock: defaultStock,
          sizes: (product.sizes || []).join(','),
          color: product.color || '',
          returnPolicy: product.returnPolicy || '7 Days Returnable',
          deliveryInfo: product.deliveryInfo || 'Free Delivery',
          material: product.specifications?.material || '',
          packContents: product.specifications?.packContents || '',
          dimensions: product.specifications?.dimensions || '',
          careInstructions: product.specifications?.careInstructions || '',
          isActive: product.isActive,
        });

        const mediaItems: MediaItem[] = [];
        const keepList: string[] = [];

        if (product.media && product.media.length > 0) {
          product.media.forEach((item: any) => {
            const url = getImageUrl(item.url);
            mediaItems.push({
              type: item.type,
              url,
              publicId: item.publicId,
              thumbnail: item.thumbnail ? getImageUrl(item.thumbnail) : undefined,
            });
            keepList.push(item.publicId || url);
          });
        } else if (product.images && product.images.length > 0) {
          product.images.forEach((img: string) => {
            const url = getImageUrl(img);
            mediaItems.push({ type: 'image', url });
            keepList.push(url);
          });
        }
        setExistingMedia(mediaItems);
        setMediaToKeep(keepList);

        const fallbackColors: VariantColor[] = (product.colorVariants || [])
          .filter((cv: any) => cv?.name)
          .map((cv: any) => ({
            name: cv.name,
            colorCode: cv.colorCode || resolveAnyColorHex(cv.name),
          }));

        const loadedVariants: SizeVariant[] = (product.sizeVariants || []).map((sv: any) => {
          let indices: number[] = [];
          if (Array.isArray(sv.mediaIndices) && sv.mediaIndices.length > 0) {
            indices = sv.mediaIndices.filter(
              (i: any) => typeof i === 'number' && i >= 0 && i < mediaItems.length
            );
          } else if (typeof sv.mediaIndex === 'number' && sv.mediaIndex >= 0) {
            indices = [sv.mediaIndex];
          } else if (sv.image) {
            const target = getImageUrl(sv.image);
            const found = mediaItems.findIndex((m) => m.url === target || m.thumbnail === target);
            if (found >= 0) indices = [found];
          }

          const existingColors: VariantColor[] =
            Array.isArray(sv.colors) && sv.colors.length > 0
              ? sv.colors.map((c: any) => ({
                  name: c.name || '',
                  colorCode: c.colorCode || resolveAnyColorHex(c.name || ''),
                }))
              : fallbackColors;

          return {
            label: sv.label || '',
            sellingPrice: String(sv.sellingPrice ?? defaultSelling),
            mrp: String(sv.mrp ?? defaultMrp),
            stock: String(sv.stock ?? 10),
            mediaIndices: indices,
            colors: existingColors,
            newColorName: '',
            newColorCode: '#0000FF',
          };
        });

        const existingLabels = new Set(loadedVariants.map((v) => v.label.toLowerCase()));
        (product.sizes || []).forEach((sz: string) => {
          const cleanLabel = String(sz || '').trim();
          if (cleanLabel && !existingLabels.has(cleanLabel.toLowerCase())) {
            loadedVariants.push({
              label: cleanLabel,
              sellingPrice: defaultSelling,
              mrp: defaultMrp,
              stock: defaultStock || '10',
              mediaIndices: [],
              colors: fallbackColors,
              newColorName: '',
              newColorCode: '#0000FF',
            });
          }
        });

        setSizeVariants(loadedVariants);

        setAboutThisItem(
          (product.aboutThisItem || []).map((h: any) => ({
            heading: h.heading || '',
            detail: h.detail || '',
          }))
        );

        setOffers(
          (product.offers || []).map((o: any) => ({
            title: o.title || '',
            description: o.description || '',
            badge: o.badge || 'Offer',
          }))
        );

        const categoryId =
          typeof product.category === 'object' ? product.category._id : product.category;
        const selectedCat = categoriesData.find((c) => c._id === categoryId);
        if (selectedCat && 'subcategories' in selectedCat) {
          setSubcategories((selectedCat as any).subcategories || []);
        }
      }

      setCategories(categoriesData.filter((c) => c.isActive));
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch product data');
      navigate('/admin/products');
    } finally {
      setFetching(false);
    }
  };

  const combinedMediaList = [
    ...existingMedia.map((m, idx) => ({
      url: m.thumbnail || m.url,
      type: m.type,
      label: `#${idx + 1}`,
    })),
    ...newMediaPreviews.map((m, idx) => ({
      url: m.url,
      type: m.type,
      label: `#${existingMedia.length + idx + 1}`,
    })),
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const value =
      e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const categoryId = e.target.value;
    setFormData({ ...formData, category: categoryId, subcategory: '' });
    const selectedCat = categories.find((c) => c._id === categoryId);
    if (selectedCat && 'subcategories' in selectedCat) {
      setSubcategories((selectedCat as any).subcategories || []);
    } else {
      setSubcategories([]);
    }
  };

  const addSizeVariant = () => {
    setSizeVariants([
      ...sizeVariants,
      {
        label: '',
        sellingPrice: formData.sellingPrice || '',
        mrp: formData.mrp || '',
        stock: formData.stock || '10',
        mediaIndices: [],
        colors: [],
        newColorName: '',
        newColorCode: '#0000FF',
      },
    ]);
  };

  const updateSizeVariant = <K extends keyof SizeVariant>(
    idx: number,
    field: K,
    value: SizeVariant[K]
  ) => {
    const updated = [...sizeVariants];
    updated[idx] = { ...updated[idx], [field]: value };
    setSizeVariants(updated);
  };

  const toggleVariantMedia = (variantIdx: number, mediaIdx: number) => {
    const updated = [...sizeVariants];
    const current = updated[variantIdx].mediaIndices;
    const exists = current.includes(mediaIdx);
    updated[variantIdx] = {
      ...updated[variantIdx],
      mediaIndices: exists
        ? current.filter((i) => i !== mediaIdx)
        : [...current, mediaIdx].sort((a, b) => a - b),
    };
    setSizeVariants(updated);
  };

  const handleVariantColorNameInput = (variantIdx: number, val: string) => {
    const autoHex = resolveAnyColorHex(val, '');
    const updated = [...sizeVariants];
    updated[variantIdx] = {
      ...updated[variantIdx],
      newColorName: val,
      ...(autoHex ? { newColorCode: autoHex } : {}),
    };
    setSizeVariants(updated);
  };

  const addColorToVariant = (variantIdx: number) => {
    const sv = sizeVariants[variantIdx];
    const name = (sv.newColorName || '').trim() || sv.newColorCode || '#0000FF';
    const code = sv.newColorCode || resolveAnyColorHex(name);
    const updated = [...sizeVariants];
    updated[variantIdx] = {
      ...sv,
      colors: [...(sv.colors || []), { name, colorCode: code }],
      newColorName: '',
    };
    setSizeVariants(updated);
  };

  const removeColorFromVariant = (variantIdx: number, colorIdx: number) => {
    const updated = [...sizeVariants];
    updated[variantIdx] = {
      ...updated[variantIdx],
      colors: updated[variantIdx].colors.filter((_, i) => i !== colorIdx),
    };
    setSizeVariants(updated);
  };

  const removeSizeVariant = (idx: number) => {
    setSizeVariants(sizeVariants.filter((_, i) => i !== idx));
  };

  const addHighlight = () => setAboutThisItem([...aboutThisItem, { heading: '', detail: '' }]);
  const updateHighlight = (idx: number, field: keyof HighlightItem, value: string) => {
    const updated = [...aboutThisItem];
    updated[idx][field] = value;
    setAboutThisItem(updated);
  };
  const removeHighlight = (idx: number) =>
    setAboutThisItem(aboutThisItem.filter((_, i) => i !== idx));

  const addOffer = () => setOffers([...offers, { title: '', description: '', badge: 'Offer' }]);
  const updateOffer = (idx: number, field: keyof OfferItem, value: string) => {
    const updated = [...offers];
    updated[idx][field] = value;
    setOffers(updated);
  };
  const removeOffer = (idx: number) => setOffers(offers.filter((_, i) => i !== idx));

  const handleNewMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + existingMedia.length + newMediaFiles.length > 20) {
      toast.error('Maximum 20 media files allowed');
      return;
    }

    const validFiles: File[] = [];
    const validPreviews: { url: string; type: 'image' | 'video'; name: string }[] = [];

    for (const file of files) {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      if (!isImage && !isVideo) {
        toast.error(`${file.name} is not an image or video`);
        continue;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 50MB limit`);
        continue;
      }
      validFiles.push(file);
      validPreviews.push({
        url: URL.createObjectURL(file),
        type: isVideo ? 'video' : 'image',
        name: file.name,
      });
    }

    if (validFiles.length > 0) {
      setNewMediaFiles([...newMediaFiles, ...validFiles]);
      setNewMediaPreviews([...newMediaPreviews, ...validPreviews]);
    }
    e.target.value = '';
  };

  const removeExistingMedia = (index: number) => {
    const removed = existingMedia[index];
    const idToRemove = removed.publicId || removed.url;
    setMediaToKeep(mediaToKeep.filter((item) => item !== idToRemove));
    setExistingMedia(existingMedia.filter((_, i) => i !== index));
    setSizeVariants((prev) =>
      prev.map((sv) => ({
        ...sv,
        mediaIndices: sv.mediaIndices
          .filter((i) => i !== index)
          .map((i) => (i > index ? i - 1 : i)),
      }))
    );
  };

  const removeNewMedia = (index: number) => {
    const globalIdx = existingMedia.length + index;
    URL.revokeObjectURL(newMediaPreviews[index].url);
    setNewMediaFiles(newMediaFiles.filter((_, i) => i !== index));
    setNewMediaPreviews(newMediaPreviews.filter((_, i) => i !== index));
    setSizeVariants((prev) =>
      prev.map((sv) => ({
        ...sv,
        mediaIndices: sv.mediaIndices
          .filter((i) => i !== globalIdx)
          .map((i) => (i > globalIdx ? i - 1 : i)),
      }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) return toast.error('Please enter product name');
    const sellingPriceNum = parseFloat(formData.sellingPrice);
    const mrpNum = parseFloat(formData.mrp);
    if (!formData.sellingPrice || sellingPriceNum <= 0) {
      return toast.error('Please enter a valid selling price');
    }
    if (!formData.mrp || mrpNum <= 0) {
      return toast.error('Please enter a valid MRP');
    }
    if (sellingPriceNum > mrpNum) {
      return toast.error('Selling price cannot be greater than MRP');
    }
    if (!formData.category) return toast.error('Please select a category');
    if (existingMedia.length === 0 && newMediaFiles.length === 0) {
      return toast.error('Please upload at least one image or video');
    }

    setLoading(true);

    const stockNum = Number(formData.stock) || 10;

    const cleanSizeVariants = sizeVariants
      .filter((sv) => sv.label.trim())
      .map((sv) => {
        const pendingName = (sv.newColorName || '').trim();
        const combinedColors = pendingName
          ? [
              ...(sv.colors || []),
              {
                name: pendingName,
                colorCode: sv.newColorCode || resolveAnyColorHex(pendingName),
              },
            ]
          : sv.colors || [];

        return {
          label: sv.label.trim(),
          sellingPrice: Number(sv.sellingPrice) || sellingPriceNum,
          mrp: Number(sv.mrp) || mrpNum,
          stock: Number(sv.stock) || 10,
          mediaIndex: sv.mediaIndices.length > 0 ? sv.mediaIndices[0] : -1,
          mediaIndices: sv.mediaIndices,
          colors: combinedColors.map((c) => ({
            name: c.name.trim(),
            colorCode: c.colorCode || resolveAnyColorHex(c.name),
            mediaIndex: sv.mediaIndices.length > 0 ? sv.mediaIndices[0] : -1,
          })),
        };
      });

    const uniqueColorMap = new Map<string, { name: string; colorCode: string }>();
    cleanSizeVariants.forEach((sv) => {
      sv.colors.forEach((c) => {
        if (c.name && !uniqueColorMap.has(c.name.toLowerCase())) {
          uniqueColorMap.set(c.name.toLowerCase(), { name: c.name, colorCode: c.colorCode });
        }
      });
    });

    if (formData.color.trim()) {
      formData.color
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
        .forEach((name) => {
          if (!uniqueColorMap.has(name.toLowerCase())) {
            uniqueColorMap.set(name.toLowerCase(), {
              name,
              colorCode: resolveAnyColorHex(name),
            });
          }
        });
    }

    const cleanColorVariants = Array.from(uniqueColorMap.values()).map((c) => ({
      name: c.name,
      colorCode: c.colorCode,
      sellingPrice: sellingPriceNum,
      mrp: mrpNum,
      stock: stockNum,
      mediaIndex: -1,
    }));

    const manualSizes = formData.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const allSizeLabels = Array.from(
      new Set([...cleanSizeVariants.map((sv) => sv.label), ...manualSizes])
    );

    const cleanHighlights = aboutThisItem.filter((h) => h.detail.trim());
    const cleanOffers = offers.filter((o) => o.title.trim() && o.description.trim());

    const specifications = {
      material: formData.material.trim(),
      packContents: formData.packContents.trim(),
      dimensions: formData.dimensions.trim(),
      careInstructions: formData.careInstructions.trim(),
    };

    const submitFormData = new FormData();
    submitFormData.append('name', formData.name);
    submitFormData.append('brand', formData.brand || 'KALASHREE HOMZ');
    submitFormData.append('sellingPrice', formData.sellingPrice);
    submitFormData.append('mrp', formData.mrp);
    submitFormData.append('description', formData.description);
    submitFormData.append('category', formData.category);
    submitFormData.append('subcategory', formData.subcategory);
    submitFormData.append('stock', formData.stock);
    submitFormData.append('color', formData.color.trim());
    submitFormData.append('isActive', String(formData.isActive));
    submitFormData.append('returnPolicy', formData.returnPolicy);
    submitFormData.append('deliveryInfo', formData.deliveryInfo);
    submitFormData.append('sizes', JSON.stringify(allSizeLabels));
    submitFormData.append('sizeVariants', JSON.stringify(cleanSizeVariants));
    submitFormData.append('colorVariants', JSON.stringify(cleanColorVariants));
    submitFormData.append('aboutThisItem', JSON.stringify(cleanHighlights));
    submitFormData.append('offers', JSON.stringify(cleanOffers));
    submitFormData.append('specifications', JSON.stringify(specifications));
    submitFormData.append('mediaToKeep', JSON.stringify(mediaToKeep));

    newMediaFiles.forEach((file) => {
      submitFormData.append('media', file);
    });

    try {
      await adminApi.updateProduct(id!, submitFormData);
      toast.success('Product updated successfully');
      navigate('/admin/products');
    } catch (error: any) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="flex-1 ml-64">
          <Header />
          <div className="p-6 flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Header />
        <div className="p-6 bg-gray-50 min-h-screen">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Edit Product</h1>
            <p className="text-gray-500 mt-1">
              Manage photos, size variants &amp; pick any colour below images
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-sm p-6 max-w-4xl space-y-8"
          >
            {/* 1. MEDIA SECTION */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-800 border-b pb-2">
                1. Product Media (Photo #1, #2, #3...)
              </h2>

              {existingMedia.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 mb-2">
                    Saved Media ({existingMedia.length}):
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {existingMedia.map((item, index) => (
                      <div
                        key={index}
                        className="relative group bg-gray-100 rounded-lg overflow-hidden aspect-square border border-gray-200"
                      >
                        {item.type === 'video' ? (
                          <video
                            src={item.url}
                            className="w-full h-full object-cover"
                            poster={item.thumbnail || ''}
                            muted
                          />
                        ) : (
                          <img
                            src={item.url}
                            alt="Media"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute top-1.5 left-1.5 bg-orange-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                          {item.type === 'video' ? <FiVideo size={11} /> : <FiImage size={11} />}
                          Photo #{index + 1}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeExistingMedia(index)}
                          className="absolute top-1.5 right-1.5 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition shadow-md"
                        >
                          <FiX className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {newMediaPreviews.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 mb-2">
                    New Media to Add ({newMediaPreviews.length}):
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {newMediaPreviews.map((item, index) => (
                      <div
                        key={index}
                        className="relative group bg-gray-100 rounded-lg overflow-hidden aspect-square border border-gray-200"
                      >
                        {item.type === 'video' ? (
                          <video src={item.url} className="w-full h-full object-cover" muted />
                        ) : (
                          <img
                            src={item.url}
                            alt={`Preview ${index}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
                          Photo #{existingMedia.length + index + 1}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeNewMedia(index)}
                          className="absolute top-1.5 right-1.5 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition shadow-md"
                        >
                          <FiX className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-2 border-dashed border-orange-300 bg-orange-50/30 rounded-lg p-5 text-center">
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleNewMediaChange}
                  className="hidden"
                  id="mediaUpload"
                />
                <label
                  htmlFor="mediaUpload"
                  className="cursor-pointer inline-flex items-center gap-2 px-5 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition"
                >
                  <FiUpload />
                  Upload New Images &amp; Videos
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  Total: {existingMedia.length + newMediaFiles.length} / 20
                </p>
              </div>
            </div>

            {/* 2. BASIC DETAILS */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-800 border-b pb-2">
                2. Basic Product Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Default Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="sellingPrice"
                    required
                    value={formData.sellingPrice}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Default MRP (₹) *
                  </label>
                  <input
                    type="number"
                    name="mrp"
                    required
                    value={formData.mrp}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    required
                    value={formData.stock}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Category *
                  </label>
                  <select
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleCategoryChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Subcategory (Optional)
                  </label>
                  <select
                    name="subcategory"
                    value={formData.subcategory}
                    onChange={handleChange}
                    disabled={!formData.category}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
                  >
                    <option value="">Select subcategory</option>
                    {subcategories.map((sub) => (
                      <option key={sub.slug} value={sub.name}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Product Colour (Optional — e.g. Blue, Grey, Pista)
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="Type colour name e.g. Blue, Grey, Maroon"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* 3. SIZE VARIANTS: SIZE -> IMAGES -> ANY COLOUR */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    3. Size Variants (Size → Images → Any Colour)
                  </h2>
                  <p className="text-xs text-gray-500">
                    Select multiple photos &amp; add any colour below images
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSizeVariant}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg text-xs font-bold"
                >
                  <FiPlus /> Add Size Variant
                </button>
              </div>

              {sizeVariants.map((sv, idx) => (
                <div
                  key={idx}
                  className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3"
                >
                  {/* 1. SIZE + PRICE + MRP + STOCK */}
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4">
                      <input
                        type="text"
                        placeholder="Size (e.g. 5 feet)"
                        value={sv.label}
                        onChange={(e) => updateSizeVariant(idx, 'label', e.target.value)}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium bg-white"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        placeholder="Price ₹"
                        value={sv.sellingPrice}
                        onChange={(e) => updateSizeVariant(idx, 'sellingPrice', e.target.value)}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        placeholder="MRP ₹"
                        value={sv.mrp}
                        onChange={(e) => updateSizeVariant(idx, 'mrp', e.target.value)}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        placeholder="Stock"
                        value={sv.stock}
                        onChange={(e) => updateSizeVariant(idx, 'stock', e.target.value)}
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white"
                      />
                    </div>
                    <div className="col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() => removeSizeVariant(idx)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                        title="Remove size"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>

                  {/* 2. SIZE KE NEECHE: MULTIPLE IMAGES */}
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs font-bold text-gray-700 mb-2">
                      Select Photos for {sv.label || 'this Size'} ({sv.mediaIndices.length}{' '}
                      selected)
                    </p>
                    {combinedMediaList.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">
                        Upload photos in Section 1 first
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {combinedMediaList.map((m, mIdx) => {
                          const isSelected = sv.mediaIndices.includes(mIdx);
                          return (
                            <button
                              key={mIdx}
                              type="button"
                              onClick={() => toggleVariantMedia(idx, mIdx)}
                              className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 transition ${
                                isSelected
                                  ? 'border-orange-500 ring-2 ring-orange-300'
                                  : 'border-gray-200 opacity-70 hover:opacity-100'
                              }`}
                            >
                              {m.type === 'video' ? (
                                <video src={m.url} className="w-full h-full object-cover" muted />
                              ) : (
                                <img
                                  src={m.url}
                                  alt={`Photo ${m.label}`}
                                  className="w-full h-full object-cover"
                                />
                              )}
                              <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] font-bold text-center">
                                {m.label}
                              </span>
                              {isSelected && (
                                <span className="absolute top-0.5 right-0.5 bg-orange-500 text-white rounded-full p-0.5">
                                  <FiCheck size={10} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 3. IMAGES KE NEECHE: KOI BHI COLOUR (PICKER + CUSTOM NAME) */}
                  <div className="pt-2 border-t border-gray-200">
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Add Any Colour (Pick shade or type name / hex)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="color"
                        value={sv.newColorCode || '#0000FF'}
                        onChange={(e) => updateSizeVariant(idx, 'newColorCode', e.target.value)}
                        className="w-9 h-9 p-0.5 border border-gray-300 rounded-lg cursor-pointer bg-white flex-shrink-0"
                        title="Pick any colour"
                      />
                      <input
                        type="text"
                        placeholder="Colour name (e.g. Pista, Rose Gold, Blue)"
                        value={sv.newColorName}
                        onChange={(e) => handleVariantColorNameInput(idx, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addColorToVariant(idx);
                          }
                        }}
                        className="flex-1 min-w-[160px] px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => addColorToVariant(idx)}
                        className="px-3.5 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg transition"
                      >
                        + Add
                      </button>
                    </div>

                    {sv.colors.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        {sv.colors.map((c, cIdx) => (
                          <span
                            key={cIdx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-800 shadow-2xs"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/20"
                              style={{ backgroundColor: c.colorCode }}
                            />
                            <span className="capitalize">{c.name}</span>
                            <button
                              type="button"
                              onClick={() => removeColorFromVariant(idx, cIdx)}
                              className="text-gray-400 hover:text-red-500 ml-0.5"
                            >
                              <FiX size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* 4. ABOUT THIS ITEM */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-lg font-bold text-gray-800">
                  4. About This Item (Bullet Highlights)
                </h2>
                <button
                  type="button"
                  onClick={addHighlight}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg text-xs font-bold"
                >
                  <FiPlus /> Add Bullet Point
                </button>
              </div>

              {aboutThisItem.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-start bg-gray-50 p-3 rounded-lg"
                >
                  <div className="col-span-4">
                    <input
                      type="text"
                      placeholder="Heading"
                      value={item.heading}
                      onChange={(e) => updateHighlight(idx, 'heading', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm font-medium"
                    />
                  </div>
                  <div className="col-span-7">
                    <input
                      type="text"
                      placeholder="Detail"
                      value={item.detail}
                      onChange={(e) => updateHighlight(idx, 'detail', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                    />
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => removeHighlight(idx)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* 5. OFFERS, SPECIFICATIONS & DESCRIPTION */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-lg font-bold text-gray-800">
                  5. Offers, Specifications &amp; Description
                </h2>
                <button
                  type="button"
                  onClick={addOffer}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-lg text-xs font-bold"
                >
                  <FiPlus /> Add Offer
                </button>
              </div>

              {offers.map((offer, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center bg-orange-50/40 p-3 rounded-lg"
                >
                  <div className="col-span-3">
                    <input
                      type="text"
                      placeholder="Offer Title"
                      value={offer.title}
                      onChange={(e) => updateOffer(idx, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                    />
                  </div>
                  <div className="col-span-8">
                    <input
                      type="text"
                      placeholder="Offer Description"
                      value={offer.description}
                      onChange={(e) => updateOffer(idx, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                    />
                  </div>
                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => removeOffer(idx)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Return Policy
                  </label>
                  <input
                    type="text"
                    name="returnPolicy"
                    value={formData.returnPolicy}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Delivery Info
                  </label>
                  <input
                    type="text"
                    name="deliveryInfo"
                    value={formData.deliveryInfo}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Material / Fabric
                  </label>
                  <input
                    type="text"
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Package Contents
                  </label>
                  <input
                    type="text"
                    name="packContents"
                    value={formData.packContents}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Dimensions</label>
                  <input
                    type="text"
                    name="dimensions"
                    value={formData.dimensions}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Care Instructions
                  </label>
                  <input
                    type="text"
                    name="careInstructions"
                    value={formData.careInstructions}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description *
                </label>
                <textarea
                  name="description"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="w-4 h-4 text-orange-500 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Product Active</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-8 py-2.5 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Product'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/products')}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;
