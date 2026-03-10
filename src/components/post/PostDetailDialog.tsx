"use client";

import React, { useState, useEffect } from "react";
import { X, Heart, MessageCircle, Bookmark, Send, MoreHorizontal, Trash2 } from "lucide-react";
import { post as httpPost, get as httpGet, del as httpDel } from "@/service/http";
import { ENDPOINTS } from "@/service/endpoint";
import { useAuthStore } from "@/store/auth-store";
import type { GridPost } from "@/components/profile/PostGrid";

interface PostDetailDialogProps {
    isOpen: boolean;
    onClose: () => void;
    post: GridPost | null;
    username: string;
    profilePictureUrl?: string | null;
    onLikeToggled?: (postId: string, liked: boolean, newCount: number) => void;
    onCommentAdded?: (postId: string, newCount: number) => void;
}

interface LikeResponse {
    liked: boolean;
    likes_count: number;
}

interface UserSummary {
    id: string;
    username: string;
    profile_picture_url?: string;
}

interface CommentResponse {
    id: string;
    user_id: string;
    post_id: string;
    content: string;
    created_at: string;
    user: UserSummary;
}

export default function PostDetailDialog({
    isOpen,
    onClose,
    post,
    username,
    profilePictureUrl,
    onLikeToggled,
    onCommentAdded,
}: PostDetailDialogProps) {
    const { user: currentUser } = useAuthStore();
    const [commentText, setCommentText] = useState("");
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [commentsCount, setCommentsCount] = useState(0);
    const [isLikeLoading, setIsLikeLoading] = useState(false);
    const [isCommentLoading, setIsCommentLoading] = useState(false);
    const [comments, setComments] = useState<CommentResponse[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);

    // Fetch initial data when dialog opens
    useEffect(() => {
        if (!isOpen || !post) return;
        setLikesCount(post.likes_count);
        setCommentsCount(post.comments_count);
        setComments([]);

        // Fetch like status
        httpGet<LikeResponse>(ENDPOINTS.LIKES.STATUS(post.id))
            .then((res) => {
                setLiked(res.liked);
                setLikesCount(res.likes_count);
            })
            .catch(console.error);

        fetchComments();
    }, [isOpen, post]);

    const fetchComments = async (cursor?: string) => {
        if (!post) return;
        try {
            const url = cursor
                ? `${ENDPOINTS.COMMENTS.LIST(post.id)}?limit=20&cursor=${encodeURIComponent(cursor)}`
                : `${ENDPOINTS.COMMENTS.LIST(post.id)}?limit=20`;

            const res = await httpGet<{ items: CommentResponse[]; next_cursor?: string }>(url);
            if (res && res.items) {
                if (cursor) {
                    setComments((prev) => [...prev, ...res.items]);
                } else {
                    setComments(res.items);
                }
                setNextCursor(res.next_cursor || null);
            }
        } catch (error) {
            console.error("Failed to fetch comments", error);
        }
    };

    if (!isOpen || !post) return null;

    const userInitial = username ? username.charAt(0).toUpperCase() : "U";

    const handleToggleLike = async () => {
        if (isLikeLoading) return;
        setIsLikeLoading(true);

        try {
            const res = await httpPost<LikeResponse>(ENDPOINTS.LIKES.TOGGLE(post.id));
            setLiked(res.liked);
            setLikesCount(res.likes_count);
            onLikeToggled?.(post.id, res.liked, res.likes_count);
        } catch (error) {
            console.error("Failed to toggle like:", error);
        } finally {
            setIsLikeLoading(false);
        }
    };

    const handlePostComment = async () => {
        if (!commentText.trim() || isCommentLoading) return;
        setIsCommentLoading(true);

        try {
            const res = await httpPost<CommentResponse>(ENDPOINTS.COMMENTS.CREATE(post.id), {
                content: commentText.trim(),
            });
            // Construct a local copy just in case the backend doesn't return the nested User object perfectly on create
            // but our backend correctly hydrates `User` if we updated it, wait, our created comment response only has ID, UserID, Content.
            // Let's manually append the current user's details for instant UI update
            const newComment = {
                ...res,
                user: {
                    id: res.user_id,
                    username: username,
                    profile_picture_url: profilePictureUrl || undefined,
                }
            };

            setComments((prev) => [newComment, ...prev]);
            setCommentText("");

            const newCount = commentsCount + 1;
            setCommentsCount(newCount);
            onCommentAdded?.(post.id, newCount);
        } catch (error) {
            console.error("Failed to post comment:", error);
        } finally {
            setIsCommentLoading(false);
        }
    };

    const handleDeletePost = async () => {
        if (confirm("Are you sure you want to delete this post?")) {
            try {
                await httpDel(ENDPOINTS.POSTS.DELETE(post.id));
                onClose();
                // To keep it simple, we just reload the page to refresh the feed
                // A better UX would be passing an `onPostDeleted` callback
                window.location.reload();
            } catch (error) {
                console.error("Failed to delete post", error);
                alert("Failed to delete post");
            }
        }
    };

    const handleDeleteComment = async (commentId: string) => {
        if (confirm("Delete this comment?")) {
            try {
                await httpDel(ENDPOINTS.COMMENTS.DELETE(post.id, commentId));
                setComments(prev => prev.filter(c => c.id !== commentId));
                const newCount = Math.max(0, commentsCount - 1);
                setCommentsCount(newCount);
                onCommentAdded?.(post.id, newCount);
            } catch (error) {
                console.error("Failed to delete comment", error);
            }
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={onClose}
        >
            {/* Close button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
            >
                <X className="w-7 h-7" />
            </button>

            {/* Modal content */}
            <div
                className="bg-white rounded-lg overflow-hidden flex flex-col md:flex-row w-full max-w-5xl max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Left: Image */}
                <div className="md:w-[60%] bg-black flex items-center justify-center min-h-[300px] md:min-h-[500px]">
                    <img
                        src={post.image_url}
                        alt={post.caption || "Post image"}
                        className="w-full h-full object-contain max-h-[90vh]"
                    />
                </div>

                {/* Right: Details */}
                <div className="md:w-[40%] flex flex-col bg-white min-w-[320px]">
                    {/* Header — user info */}
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-gray-200 shrink-0">
                            {profilePictureUrl ? (
                                <img
                                    src={profilePictureUrl}
                                    alt={username}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-indigo-500 flex items-center justify-center text-white text-sm font-semibold">
                                    {userInitial}
                                </div>
                            )}
                        </div>
                        <span className="font-semibold text-sm text-gray-900">{username}</span>
                        {currentUser?.username === username && (
                            <button onClick={handleDeletePost} className="ml-auto text-red-500 hover:text-red-700 transition-colors">
                                <Trash2 className="w-5 h-5" />
                            </button>
                        )}
                        {currentUser?.username !== username && (
                            <button className="ml-auto text-gray-500 hover:text-gray-900 transition-colors">
                                <MoreHorizontal className="w-5 h-5" />
                            </button>
                        )}
                    </div>

                    {/* Comments section — scrollable */}
                    <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar flex flex-col gap-4">
                        {/* Caption as first "comment" */}
                        {post.caption && (
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                                    {profilePictureUrl ? (
                                        <img
                                            src={profilePictureUrl}
                                            alt={username}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-indigo-500 flex items-center justify-center text-white text-xs font-semibold">
                                            {userInitial}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-900 wrap-break-word">
                                        <span className="font-semibold mr-1">{username}</span>
                                        {post.caption}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {new Date(post.created_at).toLocaleDateString("en-US", {
                                            month: "long",
                                            day: "numeric",
                                        })}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* List fetched comments */}
                        {comments.map((comment) => (
                            <div key={comment.id} className="flex gap-3 group">
                                <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                                    {comment.user.profile_picture_url ? (
                                        <img
                                            src={comment.user.profile_picture_url}
                                            alt={comment.user.username}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-indigo-500 flex items-center justify-center text-white text-xs font-semibold">
                                            {comment.user.username.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-900 wrap-break-word">
                                        <span className="font-semibold mr-1">{comment.user.username}</span>
                                        {comment.content}
                                    </p>
                                    <div className="flex items-center gap-3">
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(comment.created_at || new Date()).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </p>
                                        {currentUser?.user_id === comment.user_id && (
                                            <button
                                                onClick={() => handleDeleteComment(comment.id)}
                                                className="text-xs text-red-500 opacity-0 group-hover:opacity-100 mt-1 transition-opacity cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {comments.length === 0 && !post.caption && (
                            <div className="flex flex-col items-center justify-center py-8 text-center m-auto">
                                <h3 className="text-xl font-bold text-gray-900 mb-1">No comments yet.</h3>
                                <p className="text-sm text-gray-400">Start the conversation.</p>
                            </div>
                        )}

                        {nextCursor && (
                            <button
                                onClick={() => fetchComments(nextCursor)}
                                className="text-sm font-semibold text-gray-500 hover:text-gray-900 mx-auto mt-2 mb-4 cursor-pointer"
                            >
                                + Load more comments
                            </button>
                        )}
                    </div>

                    {/* Actions bar */}
                    <div className="border-t border-gray-200 px-4 py-3">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleToggleLike}
                                    disabled={isLikeLoading}
                                    className="hover:text-gray-500 transition-colors disabled:opacity-50"
                                >
                                    <Heart
                                        className={`w-6 h-6 transition-colors ${liked ? "fill-red-500 text-red-500" : ""
                                            }`}
                                    />
                                </button>
                                <button className="hover:text-gray-500 transition-colors">
                                    <MessageCircle className="w-6 h-6" />
                                </button>
                                <button className="hover:text-gray-500 transition-colors">
                                    <Send className="w-6 h-6" />
                                </button>
                            </div>
                            <button className="hover:text-gray-500 transition-colors">
                                <Bookmark className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Likes count */}
                        <p className="font-semibold text-sm text-gray-900 mb-1">
                            {likesCount.toLocaleString()} {likesCount === 1 ? "like" : "likes"}
                        </p>

                        {/* Timestamp */}
                        <p className="text-xs text-gray-400 uppercase mb-3">
                            {new Date(post.created_at).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                            })}
                        </p>
                    </div>

                    {/* Add comment bar */}
                    <div className="border-t border-gray-200 px-4 py-3 flex items-center gap-3">
                        <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handlePostComment();
                            }}
                            placeholder="Add a comment..."
                            className="flex-1 bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                        />
                        <button
                            onClick={handlePostComment}
                            disabled={!commentText.trim() || isCommentLoading}
                            className="text-blue-500 font-semibold text-sm hover:text-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            Post
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
