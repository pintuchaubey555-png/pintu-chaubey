import React, { useState } from 'react';
import { BookOpen, ChevronRight, Clock, X } from 'lucide-react';
import { BlogPost, RouteId } from '../../types';
import { BLOG_POSTS } from '../../data/initialData';
import { PageHeader } from '../Layout';

export function BlogScreen({
  onNavigate,
  onSupport,
}: {
  onNavigate: (route: RouteId) => void;
  onSupport: () => void;
}) {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  return (
    <div className="pb-8">
      <PageHeader
        title="Blog & Guides"
        onBack={() => onNavigate('home')}
        onSupport={onSupport}
      />

      <div className="p-3 lg:p-6 space-y-4">
        <div className="purple-card-glossy rounded-3xl p-5 text-white flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <BookOpen className="h-7 w-7 text-amber-300" />
          </div>
          <div>
            <h2 className="font-display text-xl font-black">Learn &amp; Grow Faster</h2>
            <p className="text-xs sm:text-sm text-purple-100 mt-0.5">
              Practical tips on building your referral team, selecting earning cycles, and boosting daily rewards.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="soft-white-card rounded-3xl overflow-hidden flex flex-col cursor-pointer transition hover:border-purple-400"
            >
              <div className="h-44 bg-[#19053b] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-bold text-purple-700">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="h-3 w-3" /> {post.readTime}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#1f0647] mt-1 leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-xs text-purple-900/75 mt-1.5 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-purple-100">
                  <span className="text-[11px] font-semibold text-purple-600">{post.date}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[#5208d6]">
                    Read Guide <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#18033b]/65 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border border-purple-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 bg-[#160736]">
              <img
                src={selectedPost.image}
                alt={selectedPost.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close article"
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="text-xs font-bold text-purple-700">
                {selectedPost.category} · {selectedPost.date} · {selectedPost.readTime}
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#1f0647] leading-tight">
                {selectedPost.title}
              </h2>
              <div className="space-y-3 text-sm text-purple-950/85 leading-relaxed pt-1">
                {selectedPost.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="purple-btn-glossy mt-4 w-full rounded-full py-3 text-sm font-extrabold text-white cursor-pointer"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
