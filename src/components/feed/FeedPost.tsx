"use client";

import React, { useState } from "react";
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal } from "lucide-react";
import { post as httpPost } from "@/service/http";
import { ENDPOINTS } from "@/service/endpoint";
import { formatDistanceToNowStrict } from "date-fns";
import PostDetailDialog from "@/components/post/PostDetailDialog";
import { useProfileStore } from "@/store/profile-store";

export interface FeedPostData {
    id: string;
    image_url: string;
    caption?: string;
    created_at: string;
    likes_count: number;
    comments_count: number;
    has_liked: boolean;
    user: {
        id: string;
        username: string;
        profile_picture_url?: string;
    };
}

interface FeedPostProps {
    post: FeedPostData;
    onUpdatePost: (updatedPost: FeedPostData) => void;
}

export default function FeedPost({ post, onUpdatePost }: FeedPostProps) {
    const { profile } = useProfileStore();
    const [isLikeLoading, setIsLikeLoading] = useState(false);
    const [isCommentLoading, setIsCommentLoading] = useState(false);
    const [commentText, setCommentText] = useState("");
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    const userInitial = post.user.username.charAt(0).toUpperCase();

    const handleToggleLike = async () => {
        if (isLikeLoading) return;
        setIsLikeLoading(true);

        // Optimistic UI update
        const optimisticLiked = !post.has_liked;
        const optimisticCount = optimisticLiked ? post.likes_count + 1 : Math.max(0, post.likes_count - 1);

        onUpdatePost({
            ...post,
            has_liked: optimisticLiked,
            likes_count: optimisticCount,
        });

        try {
            const res = await httpPost<{ liked: boolean; likes_count: number }>(ENDPOINTS.LIKES.TOGGLE(post.id));
            // Sync with actual backend response just in case
            onUpdatePost({
                ...post,
                has_liked: res.liked,
                likes_count: res.likes_count,
            });
        } catch (error) {
            console.error("Failed to toggle like:", error);
            // Revert on failure
            onUpdatePost(post);
        } finally {
            setIsLikeLoading(false);
        }
    };

    const handlePostComment = async () => {
        if (!commentText.trim() || isCommentLoading) return;
        setIsCommentLoading(true);

        try {
            await httpPost(ENDPOINTS.COMMENTS.CREATE(post.id), {
                content: commentText.trim(),
            });
            setCommentText("");
            onUpdatePost({
                ...post,
                comments_count: post.comments_count + 1,
            });
            // Actually, to see the comment, they can open the dialog.
            // But we increment the count so they know it worked.
        } catch (error) {
            console.error("Failed to post comment:", error);
        } finally {
            setIsCommentLoading(false);
        }
    };

    // Callback used by the Dialog when interacting from inside the modal
    const handleDialogLikeToggled = (postId: string, liked: boolean, newCount: number) => {
        if (postId === post.id) {
            onUpdatePost({
                ...post,
                has_liked: liked,
                likes_count: newCount,
            });
        }
    };

    const handleDialogCommentAdded = (postId: string, newCount: number) => {
        if (postId === post.id) {
            onUpdatePost({
                ...post,
                comments_count: newCount,
            });
        }
    };

    return (
        <article className="border-b border-gray-200 pb-5 mb-5 max-w-[470px] mx-auto w-full">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 px-1">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-gray-200 cursor-pointer">
                        {post.user.profile_picture_url ? (
                            <img src={post.user.profile_picture_url} alt={post.user.username} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-indigo-500 flex items-center justify-center text-white text-xs font-semibold">
                                {userInitial}
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="font-semibold text-sm text-gray-900 cursor-pointer">{post.user.username}</span>
                        <span className="text-gray-400 text-sm mx-1">•</span>
                        <span className="text-gray-400 text-sm">
                            {formatDistanceToNowStrict(new Date(post.created_at))}
                        </span>
                    </div>
                </div>
                <button className="text-gray-900 hover:text-gray-500 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                </button>
            </div>

            {/* Media */}
            <div
                className="rounded-sm overflow-hidden bg-gray-100 flex items-center justify-center border border-gray-200 relative aspect-square cursor-pointer"
                onDoubleClick={handleToggleLike}
            >
                <img src={post.image_url} alt="Post content" className="w-full h-full object-cover" />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleToggleLike}
                        disabled={isLikeLoading}
                        className="hover:opacity-50 transition-opacity disabled:opacity-50"
                    >
                        <Heart
                            className={`w-6 h-6 transition-colors ${post.has_liked ? "fill-red-500 text-red-500" : "text-gray-900"
                                }`}
                        />
                    </button>
                    <button onClick={() => setIsDetailOpen(true)} className="hover:opacity-50 transition-opacity text-gray-900">
                        <MessageCircle className="w-6 h-6" />
                    </button>
                    <button className="hover:opacity-50 transition-opacity text-gray-900">
                        <Send className="w-6 h-6" />
                    </button>
                </div>
                <button className="hover:opacity-50 transition-opacity text-gray-900">
                    <Bookmark className="w-6 h-6" />
                </button>
            </div>

            {/* Likes */}
            <div className="font-semibold text-sm text-gray-900 mb-1 px-1 cursor-pointer">
                {post.likes_count.toLocaleString()} {post.likes_count === 1 ? "like" : "likes"}
            </div>

            {/* Caption */}
            {post.caption && (
                <div className="px-1 mb-1 wrap-break-word">
                    <span className="font-semibold text-sm text-gray-900 mr-2 cursor-pointer">{post.user.username}</span>
                    <span className="text-sm text-gray-900">{post.caption}</span>
                </div>
            )}

            {/* Comments link */}
            {post.comments_count > 0 && (
                <div className="px-1 mb-2">
                    <button
                        onClick={() => setIsDetailOpen(true)}
                        className="text-sm text-gray-500 hover:text-gray-400 cursor-pointer"
                    >
                        View all {post.comments_count.toLocaleString()} comments
                    </button>
                </div>
            )}

            {/* Add Comment Inline */}
            <div className="px-1 flex items-center gap-2 mt-2 border-b border-transparent focus-within:border-gray-300 pb-1 transition-colors">
                <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handlePostComment();
                    }}
                    placeholder="Add a comment..."
                    className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-500 focus:outline-none"
                />
                {commentText.trim() && (
                    <button
                        onClick={handlePostComment}
                        disabled={isCommentLoading}
                        className="text-blue-500 font-semibold text-sm hover:text-blue-700 disabled:opacity-50 transition-colors"
                    >
                        Post
                    </button>
                )}
            </div>

            {/* Hidden Dialog triggered by comment button or image click */}
            <PostDetailDialog
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                // We map FeedPostData to GridPost format just for the dialog (since it shares components)
                post={{
                    id: post.id,
                    image_url: post.image_url,
                    caption: post.caption,
                    likes_count: post.likes_count,
                    comments_count: post.comments_count,
                    created_at: post.created_at,
                }}
                username={post.user.username}
                profilePictureUrl={post.user.profile_picture_url}
                onLikeToggled={handleDialogLikeToggled}
                onCommentAdded={handleDialogCommentAdded}
            />
        </article>
    );
}
