"use client";
import React, { useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import PostDetailDialog from '@/components/post/PostDetailDialog';

export interface GridPost {
    id: string;
    image_url: string;
    caption?: string;
    likes_count: number;
    comments_count: number;
    created_at: string;
}

function PostTile({ post, onClick }: { post: GridPost; onClick: () => void }) {
    const [imgError, setImgError] = useState(false);

    return (
        <div
            className="relative aspect-square cursor-pointer group bg-gray-100 overflow-hidden"
            onClick={onClick}
        >
            {!imgError ? (
                <img
                    src={post.image_url}
                    alt={post.caption || "User post"}
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                />
            ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">Image unavailable</span>
                </div>
            )}

            {/* Hover Overlay — Likes & Comments */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-6 text-white font-bold">
                <div className="flex items-center gap-2">
                    <Heart className="w-6 h-6 fill-white" />
                    <span>{post.likes_count.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                    <MessageCircle className="w-6 h-6 fill-white" />
                    <span>{post.comments_count.toLocaleString()}</span>
                </div>
            </div>
        </div>
    );
}

interface PostGridProps {
    posts: GridPost[];
    isLoadingMore?: boolean;
    hasMore?: boolean;
    loadMoreRef?: React.RefObject<HTMLDivElement | null>;
    username: string;
    profilePictureUrl?: string | null;
}

export default function PostGrid({ posts, isLoadingMore, loadMoreRef, username, profilePictureUrl }: PostGridProps) {
    const [selectedPost, setSelectedPost] = useState<GridPost | null>(null);
    const [localPosts, setLocalPosts] = useState<GridPost[]>(posts);

    // Keep local posts in sync with parent
    React.useEffect(() => {
        setLocalPosts(posts);
    }, [posts]);

    const handleLikeToggled = (postId: string, _liked: boolean, newCount: number) => {
        setLocalPosts(prev =>
            prev.map(p => p.id === postId ? { ...p, likes_count: newCount } : p)
        );
        setSelectedPost(prev =>
            prev && prev.id === postId ? { ...prev, likes_count: newCount } : prev
        );
    };

    const handleCommentAdded = (postId: string, newCount: number) => {
        setLocalPosts(prev =>
            prev.map(p => p.id === postId ? { ...p, comments_count: newCount } : p)
        );
        setSelectedPost(prev =>
            prev && prev.id === postId ? { ...prev, comments_count: newCount } : prev
        );
    };

    if (!localPosts || localPosts.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <div className="w-16 h-16 rounded-full border-2 border-gray-900 flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">No Posts Yet</h2>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-3 gap-1 md:gap-8 pb-4">
                {localPosts.map((post) => (
                    <PostTile
                        key={post.id}
                        post={post}
                        onClick={() => setSelectedPost(post)}
                    />
                ))}
            </div>

            {/* Infinite scroll sentinel */}
            <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
                {isLoadingMore && (
                    <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin" />
                )}
            </div>

            {/* Post Detail Dialog */}
            <PostDetailDialog
                isOpen={!!selectedPost}
                onClose={() => setSelectedPost(null)}
                post={selectedPost}
                username={username}
                profilePictureUrl={profilePictureUrl}
                onLikeToggled={handleLikeToggled}
                onCommentAdded={handleCommentAdded}
            />
        </>
    );
}
