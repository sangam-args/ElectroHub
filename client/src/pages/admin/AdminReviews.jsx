import { useEffect, useState } from 'react';
import {
  Loader2, Trash2, Star, Image as ImageIcon, Play, Search,
  MessageSquare, AlertTriangle, CheckCircle2, Eye, X,
  TrendingUp, Award, Filter, User as UserIcon, Calendar
} from 'lucide-react';
import api from '../../api/axios.js';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);

  const fetchReviews = async () => {
    try {
      const { data } = await api.get('/reviews/admin/all');
      setReviews(data.data.reviews);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review? This action cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(reviews.filter(r => r._id !== id));
      if (selectedReview?._id === id) setSelectedReview(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete review');
    } finally {
      setDeletingId(null);
    }
  };

  // Filtering
  const filteredReviews = reviews.filter(r => {
    // Search
    if (search) {
      const q = search.toLowerCase();
      const matchesSearch =
        r.product?.name?.toLowerCase().includes(q) ||
        r.user?.name?.toLowerCase().includes(q) ||
        r.user?.email?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }

    // Tab filters
    if (activeTab === 'all') return true;
    if (activeTab === '5star') return r.rating === 5;
    if (activeTab === '4star') return r.rating === 4;
    if (activeTab === '3star') return r.rating === 3;
    if (activeTab === 'low') return r.rating <= 2;
    if (activeTab === 'media') return (r.reviewImages?.length > 0 || r.reviewVideos?.length > 0);
    return true;
  });

  // Stats
  const totalCount = reviews.length;
  const avgRating = totalCount > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount).toFixed(1)
    : 0;
  const withMediaCount = reviews.filter(r =>
    r.reviewImages?.length > 0 || r.reviewVideos?.length > 0
  ).length;
  const lowRatingCount = reviews.filter(r => r.rating <= 2).length;

  const getTabCount = (key) => {
    if (key === 'all') return totalCount;
    if (key === '5star') return reviews.filter(r => r.rating === 5).length;
    if (key === '4star') return reviews.filter(r => r.rating === 4).length;
    if (key === '3star') return reviews.filter(r => r.rating === 3).length;
    if (key === 'low') return lowRatingCount;
    if (key === 'media') return withMediaCount;
    return 0;
  };

  // Rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));

  // ================ LOADING SKELETON ================
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="h-6 bg-slate-200 rounded w-48 animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'all', label: 'All Reviews' },
    { key: '5star', label: '5★' },
    { key: '4star', label: '4★' },
    { key: '3star', label: '3★' },
    { key: 'low', label: 'Low (1-2★)' },
    { key: 'media', label: 'With Media' },
  ];

  return (
    <div className="space-y-6">

      {/* ============ STATS CARDS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-brand-50 text-brand-600 flex-shrink-0">
              <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Total Reviews
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{totalCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">All time</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
              <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-amber-500" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Average Rating
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-amber-700">{avgRating}</p>
          <div className="flex gap-0.5 mt-1">
            {[1, 2, 3, 4, 5].map(s => (
              <Star key={s} className={`h-2.5 w-2.5 ${avgRating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
              <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              With Media
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-purple-700">{withMediaCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Photos / videos</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 hover:shadow-md transition-all">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-xl bg-red-50 text-red-500 flex-shrink-0">
              <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Low Ratings
            </p>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-red-700">{lowRatingCount}</p>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1">1-2 stars</p>
        </div>
      </div>

      {/* ============ MAIN CARD ============ */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" />
              Manage Reviews
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Moderate customer reviews and media
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search product, user, or review..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 py-2 text-sm"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-200 bg-slate-50/50 overflow-x-auto scrollbar-hide">
          <div className="flex gap-1">
            {tabs.map(tab => {
              const count = getTabCount(tab.key);
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table (Desktop) */}
        <div className="hidden lg:block overflow-x-auto">
          {filteredReviews.length === 0 ? (
            <EmptyState activeTab={activeTab} hasSearch={!!search} />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Product</th>
                  <th className="px-6 py-3 font-semibold">Customer</th>
                  <th className="px-6 py-3 font-semibold">Rating & Review</th>
                  <th className="px-6 py-3 font-semibold text-center">Media</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReviews.map((review) => {
                  const hasMedia = review.reviewImages?.length > 0 || review.reviewVideos?.length > 0;

                  return (
                    <tr key={review._id} className="hover:bg-slate-50 transition-colors group">

                      {/* Product */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                            {review.product?.images?.[0] ? (
                              <img
                                src={review.product.images[0]}
                                alt={review.product.name}
                                className="h-full w-full object-contain p-1"
                                loading="lazy"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-slate-300">
                                <ImageIcon className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-sm line-clamp-2 max-w-[180px]">
                              {review.product?.name || 'Deleted Product'}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 text-sm truncate max-w-[140px]">
                              {review.user?.name || 'Unknown'}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate max-w-[140px]">
                              {review.user?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Rating & Review */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 mb-1">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star
                              key={s}
                              className={`h-3 w-3 ${review.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                            />
                          ))}
                          <span className="text-xs font-bold text-slate-700 ml-1">
                            {review.rating}.0
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 line-clamp-2 max-w-xs">
                          {review.comment}
                        </p>
                      </td>

                      {/* Media */}
                      <td className="px-6 py-4">
                        {hasMedia ? (
                          <div className="flex items-center gap-1">
                            {review.reviewImages?.slice(0, 2).map((img, i) => (
                              <a
                                key={`img-${i}`}
                                href={img}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="h-9 w-9 rounded-lg border border-slate-200 overflow-hidden hover:border-brand-400 transition-colors"
                              >
                                <img src={img} className="h-full w-full object-cover" alt={`Review ${i + 1}`} />
                              </a>
                            ))}
                            {review.reviewVideos?.slice(0, 1).map((vid, i) => (
                              <a
                                key={`vid-${i}`}
                                href={vid}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="h-9 w-9 rounded-lg border border-slate-200 overflow-hidden relative bg-slate-900 hover:border-brand-400 transition-colors"
                              >
                                <video src={vid} className="h-full w-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <Play className="h-3 w-3 text-white fill-white" />
                                </div>
                              </a>
                            ))}
                            {(review.reviewImages?.length + review.reviewVideos?.length) > 3 && (
                              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-1 rounded">
                                +{(review.reviewImages?.length || 0) + (review.reviewVideos?.length || 0) - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">No media</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setSelectedReview(review)}
                            className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(review._id)}
                            disabled={deletingId === review._id}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                            title="Delete Review"
                          >
                            {deletingId === review._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden p-4 space-y-3">
          {filteredReviews.length === 0 ? (
            <EmptyState activeTab={activeTab} hasSearch={!!search} />
          ) : (
            filteredReviews.map(review => {
              const hasMedia = review.reviewImages?.length > 0 || review.reviewVideos?.length > 0;

              return (
                <div
                  key={review._id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="h-12 w-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                      {review.product?.images?.[0] ? (
                        <img
                          src={review.product.images[0]}
                          alt={review.product.name}
                          className="h-full w-full object-contain p-1"
                          loading="lazy"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-300">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                        {review.product?.name || 'Deleted Product'}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star
                            key={s}
                            className={`h-2.5 w-2.5 ${review.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                          />
                        ))}
                        <span className="text-[10px] font-bold text-slate-600 ml-1">
                          {review.rating}.0
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Comment */}
                  <p className="text-xs text-slate-700 line-clamp-3 mb-3 p-2 bg-slate-50 rounded-lg">
                    {review.comment}
                  </p>

                  {/* Customer + Date */}
                  <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-6 w-6 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                        {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <p className="text-[10px] text-slate-600 truncate">
                        {review.user?.name || 'Unknown'}
                      </p>
                    </div>
                    <p className="text-[10px] text-slate-400 flex-shrink-0">
                      {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>

                  {/* Media thumbnails */}
                  {hasMedia && (
                    <div className="flex gap-1 mb-3">
                      {review.reviewImages?.slice(0, 4).map((img, i) => (
                        <a
                          key={`m-img-${i}`}
                          href={img}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-12 w-12 rounded-lg border border-slate-200 overflow-hidden flex-shrink-0"
                        >
                          <img src={img} className="h-full w-full object-cover" alt="Review" />
                        </a>
                      ))}
                      {review.reviewVideos?.slice(0, 1).map((vid, i) => (
                        <a
                          key={`m-vid-${i}`}
                          href={vid}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-12 w-12 rounded-lg border border-slate-200 overflow-hidden relative bg-slate-900 flex-shrink-0"
                        >
                          <video src={vid} className="h-full w-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className="h-3 w-3 text-white fill-white" />
                          </div>
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedReview(review)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 text-xs font-bold transition"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                    <button
                      onClick={() => handleDelete(review._id)}
                      disabled={deletingId === review._id}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition disabled:opacity-50"
                    >
                      {deletingId === review._id ? (
                        <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Deleting</>
                      ) : (
                        <><Trash2 className="h-3.5 w-3.5" /> Delete</>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ============ REVIEW DETAIL MODAL ============ */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 animate-fade-in-up"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
                  <Star className="h-5 w-5 fill-amber-500" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Review Details</h3>
                  <p className="text-xs text-slate-500">
                    {new Date(selectedReview.createdAt).toLocaleString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReview(null)}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition"
                aria-label="Close"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">

              {/* Product */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="h-14 w-14 rounded-lg bg-white border border-slate-200 overflow-hidden flex-shrink-0">
                  {selectedReview.product?.images?.[0] ? (
                    <img
                      src={selectedReview.product.images[0]}
                      alt={selectedReview.product.name}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-300">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-brand-600 uppercase tracking-wide">Product</p>
                  <p className="font-bold text-slate-900 text-sm line-clamp-2">
                    {selectedReview.product?.name || 'Deleted Product'}
                  </p>
                </div>
              </div>

              {/* Customer */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-base flex-shrink-0">
                  {selectedReview.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Reviewed By</p>
                  <p className="font-bold text-slate-900 text-sm truncate">
                    {selectedReview.user?.name || 'Unknown'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {selectedReview.user?.email}
                  </p>
                </div>
              </div>

              {/* Rating */}
              <div>
                <p className="text-sm font-bold text-slate-800 mb-2">Rating</p>
                <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        className={`h-6 w-6 ${selectedReview.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                  <span className="text-2xl font-extrabold text-amber-700 ml-1">
                    {selectedReview.rating}.0
                  </span>
                </div>
              </div>

              {/* Comment */}
              <div>
                <p className="text-sm font-bold text-slate-800 mb-2">Review Comment</p>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {selectedReview.comment}
                  </p>
                </div>
              </div>

              {/* Media Gallery */}
              {(selectedReview.reviewImages?.length > 0 || selectedReview.reviewVideos?.length > 0) && (
                <div>
                  <p className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-brand-600" />
                    Attached Media
                    <span className="text-xs font-normal text-slate-500">
                      ({selectedReview.reviewImages?.length || 0} photos
                      {selectedReview.reviewVideos?.length > 0 && `, ${selectedReview.reviewVideos.length} videos`})
                    </span>
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {selectedReview.reviewImages?.map((img, i) => (
                      <a
                        key={`m-img-${i}`}
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-square rounded-lg border-2 border-slate-200 overflow-hidden hover:border-brand-400 hover:scale-105 transition-all group relative"
                      >
                        <img src={img} className="h-full w-full object-cover" alt={`Review ${i + 1}`} />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                          <Eye className="h-5 w-5 text-white" />
                        </div>
                      </a>
                    ))}
                    {selectedReview.reviewVideos?.map((vid, i) => (
                      <a
                        key={`m-vid-${i}`}
                        href={vid}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-square rounded-lg border-2 border-slate-200 overflow-hidden hover:border-brand-400 hover:scale-105 transition-all group relative bg-slate-900"
                      >
                        <video src={vid} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Play className="h-6 w-6 text-white fill-white" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Delete Action */}
              <div className="border-t-2 border-slate-200 pt-4">
                <button
                  onClick={() => handleDelete(selectedReview._id)}
                  disabled={deletingId === selectedReview._id}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 text-red-700 border-2 border-red-200 hover:bg-red-100 font-bold text-sm transition disabled:opacity-50"
                >
                  {deletingId === selectedReview._id ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Deleting...</>
                  ) : (
                    <><Trash2 className="h-4 w-4" /> Delete Review</>
                  )}
                </button>
                <p className="text-[10px] text-slate-500 text-center mt-2">
                  This action cannot be undone. The review will be permanently removed.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// Empty State Component
// ============================================================
const EmptyState = ({ activeTab, hasSearch }) => (
  <div className="text-center py-16 px-4">
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
      <Star className="h-8 w-8 text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-900 mb-1">
      {hasSearch
        ? 'No matching reviews'
        : activeTab === 'all'
        ? 'No reviews yet'
        : `No ${activeTab === 'low' ? 'low rating' : activeTab === 'media' ? 'media' : activeTab.replace('star', '-star')} reviews`}
    </h3>
    <p className="text-sm text-slate-500 max-w-sm mx-auto">
      {hasSearch
        ? 'Try a different search term.'
        : activeTab === 'all'
        ? 'Customer reviews will appear here once they start reviewing.'
        : 'Switch tabs to view other reviews.'}
    </p>
  </div>
);

export default AdminReviews;