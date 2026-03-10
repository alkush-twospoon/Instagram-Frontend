"use client";

import React, { useState } from 'react';
import { Heart, MessageCircle } from 'lucide-react';

export interface PostProps {
    id: string;
    user: {
        username: string;
        avatarUrl?: string;
    };
    image: string;
    likes: number;
    caption: string;
    timestamp: string;
}

export default function Post({ post }: { post: PostProps }) {
    const [isLiked, setIsLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(post.likes);

    const handleLike = () => {
        if (isLiked) {
            setLikesCount(prev => prev - 1);
            setIsLiked(false);
        } else {
            setLikesCount(prev => prev + 1);
            setIsLiked(true);
        }
    };

    return (
        <article className="bg-white border border-gray-200 rounded-xl max-w-[470px] w-full mx-auto mb-6 shadow-sm overflow-hidden transition-all hover:shadow-md">
            {/* Post Header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-100">
                <div className="flex items-center gap-3 cursor-pointer group">
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200">
                        <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
                            {post.user.avatarUrl ? (
                                <img
                                    src={post.user.avatarUrl}
                                    alt={post.user.username}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-indigo-100 text-indigo-800 flex items-center justify-center text-xs font-bold">
                                    {post.user.username.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>
                    <span className="font-semibold text-sm text-gray-900 group-hover:text-gray-600 transition-colors">
                        {post.user.username}
                    </span>
                </div>
            </div>

            {/* Post Image */}
            <div className="relative aspect-square w-full bg-gray-100 overflow-hidden group">
                <img
                    src={post.image}
                    alt={`Post by ${post.user.username}`}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    onDoubleClick={handleLike}
                />
            </div>

            {/* Post Actions & Content */}
            <div className="p-4">
                <div className="flex items-center gap-4 mb-3">
                    <button
                        onClick={handleLike}
                        className="text-gray-900 hover:text-gray-600 focus:outline-none transition-transform active:scale-75"
                    >
                        <Heart
                            className={`w-6 h-6 transition-colors duration-200 ${isLiked ? 'fill-red-500 text-red-500' : ''}`}
                        />
                    </button>
                    <button className="text-gray-900 hover:text-gray-600 outline-none transition-transform active:scale-95">
                        <MessageCircle className="w-6 h-6" />
                    </button>
                </div>

                {/* Likes Count */}
                <div className="font-semibold text-sm text-gray-900 mb-2">
                    {likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}
                </div>

                {/* Caption */}
                <div className="text-sm">
                    <span className="font-semibold text-gray-900 mr-2 hover:underline cursor-pointer">
                        {post.user.username}
                    </span>
                    <span className="text-gray-800 wrap-break-word leading-relaxed">
                        {post.caption}
                    </span>
                </div>

                {/* Timestamp */}
                <div className="text-[10px] text-gray-500 uppercase mt-3 font-medium tracking-wide">
                    {post.timestamp}
                </div>
            </div>
        </article>
    );
}
