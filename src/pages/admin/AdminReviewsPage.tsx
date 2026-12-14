import { useEffect, useState } from 'react';
import { Check, Star, Trash2, X } from 'lucide-react';
import {
  deleteReviewAdmin,
  fetchAllReviewsAdmin,
  updateReviewStatusAdmin,
} from '@/services/api';
import type { Review } from '@/types/database';

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);

  const load = async () => {
    const data = await fetchAllReviewsAdmin();
    setReviews(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStatus = async (id: string, status: 'approved' | 'rejected') => {
    await updateReviewStatusAdmin(id, status);
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this review?')) return;
    await deleteReviewAdmin(id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
          Customer Reviews Moderation
        </h1>
        <p className="text-xs text-plum-800/70 mt-1">
          Only approved reviews appear on the public website.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((rev) => (
          <div key={rev.id} className="editorial-card rounded-3xl p-5 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-plum-900">{rev.customer_name}</p>
                <div className="flex text-amber-500 mt-0.5">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase ${
                  rev.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-800'
                    : rev.status === 'rejected'
                    ? 'bg-rose-50 text-rose-800'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {rev.status}
              </span>
            </div>

            <p className="text-xs text-plum-800/80 leading-relaxed">{rev.review_text}</p>

            {rev.cake_image_url && (
              <img
                src={rev.cake_image_url}
                alt="Customer cake"
                className="h-24 w-24 rounded-xl object-cover"
              />
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => void handleStatus(rev.id, 'approved')}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Check className="h-3.5 w-3.5" /> Approve
              </button>
              <button
                type="button"
                onClick={() => void handleStatus(rev.id, 'rejected')}
                className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <X className="h-3.5 w-3.5" /> Reject
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(rev.id)}
                className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
