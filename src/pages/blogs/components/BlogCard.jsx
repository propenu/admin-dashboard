// /blogs/components/BlogCard.jsx
import React, { useState } from "react";
import {
  Clock,
  Play,
  Tag,
  Share2,
  Eye,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  formatDate,
  formatReadTime,
  getBlogStatusConfig,
  getBlogVideoPreview,
  getTagColor,
  resolveBlogImage,
  truncateText,
} from "../utility/blogHelpers";

const BlogCard = ({
  blog,
  isVideo = false,
  onEdit,
  onDelete,
  onLike,
  onShare,
  onView,
  likeLoading,
}) => {
  const status = getBlogStatusConfig(blog?.published);
  const videoPreview = isVideo ? getBlogVideoPreview(blog?.url) : null;
  const title = (isVideo && blog?.videoTitle) || blog?.title;
  const featuredImage = resolveBlogImage(blog?.featuredImage);
  const [failedImage, setFailedImage] = useState("");
  const image = videoPreview?.thumbnail || featuredImage;

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
      {/* Same frame + fill for every card (matches first-two pattern) */}
      <div className="relative aspect-[16/7.7] w-full overflow-hidden border-b border-slate-100 bg-[#eef6f1]">
        {image && image !== failedImage ? (
          <img
            src={image}
            alt={isVideo ? "" : blog?.imageAlt || title}
            loading="lazy"
            onError={() => setFailedImage(image)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-100">
            {!isVideo && <Tag size={36} className="text-emerald-300" />}
          </div>
        )}

        {videoPreview && (
          <a
            href={videoPreview.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open video in a new tab: ${title}`}
            className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/25 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/75 text-white">
              <Play size={22} fill="currentColor" aria-hidden="true" />
            </span>
          </a>
        )}

        <span
          className={`absolute top-2.5 left-2.5 z-10 text-xs font-semibold px-2.5 py-1 rounded-full border shadow-sm backdrop-blur-sm ${status.color}`}
        >
          {status.label}
        </span>

        {blog?.featured && (
          <span className="absolute top-2.5 right-2.5 z-10 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shadow-sm">
            Featured
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Category */}
        {blog?.category && (
          <span className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
            {blog.category}
          </span>
        )}

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
          {title}
        </h3>

        {/* Excerpt */}
        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
          {truncateText(isVideo ? blog?.videoDescription : blog?.excerpt, 100)}
        </p>

        {/* Tags */}
        {blog?.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {blog.tags.slice(0, 3).map((tag, i) => (
              <span
                key={tag}
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getTagColor(i)}`}
              >
                {tag}
              </span>
            ))}
            {blog.tags.length > 3 && (
              <span className="text-[10px] text-gray-400">
                +{blog.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 text-[11px] text-gray-400 mt-auto pt-2 border-t border-gray-50">
          {isVideo ? (
            <span>{blog?.videoFormat === "short" ? "Short video" : "Video"}</span>
          ) : (
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {formatReadTime(blog?.readTime)}
            </span>
          )}
          <span className="flex items-center gap-1">
            {formatDate(blog?.createdAt || blog?.updatedAt)}
          </span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-100 bg-gray-50/60">
        <div className="flex items-center gap-1">
          <ActionBtn
            icon={<Eye size={13} />}
            label="View"
            onClick={() => onView?.(blog)}
          />
          <ActionBtn
            icon={<Pencil size={13} />}
            label="Edit"
            onClick={() => onEdit?.(blog)}
            color="text-blue-500 hover:bg-blue-50"
          />
          <ActionBtn
            icon={<Trash2 size={13} />}
            label="Delete"
            onClick={() => onDelete?.(blog)}
            color="text-red-500 hover:bg-red-50"
          />
        </div>
        <div className="flex items-center gap-1">
          {/* <ActionBtn
            icon={
              likeLoading ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Heart size={13} />
              )
            }
            label="Like"
            onClick={() => {
              if (!likeLoading) {
                onLike?.(blog?._id);
              }
            }}
            color="text-pink-500 hover:bg-pink-50"
          /> */}
          <ActionBtn
            icon={<Share2 size={13} />}
            label="Share"
            onClick={() => onShare?.(blog)}
            color="text-indigo-500 hover:bg-indigo-50"
          />
        </div>
      </div>
    </div>
  );
};


const ActionBtn = ({
  icon,
  label,
  onClick,
  color = "text-emerald-600 hover:bg-emerald-50",
  disabled = false,
}) => (
  <button
    disabled={disabled}
    onClick={onClick}
    title={label}
    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors
      ${color}
      ${disabled ? "opacity-50 cursor-not-allowed" : ""}
    `}
  >
    {icon}
    <span className="hidden sm:inline">{label}</span>
  </button>
);

export default BlogCard;
