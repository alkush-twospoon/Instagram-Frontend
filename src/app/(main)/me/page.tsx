"use client";

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileTabs from '@/components/profile/ProfileTabs';
import PostGrid, { type GridPost } from '@/components/profile/PostGrid';
import { useProfileStore } from '@/store/profile-store';
import { get, getToken } from '@/service/http';
import { ENDPOINTS } from '@/service/endpoint';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface PaginatedPostsResponse {
    items: GridPost[];
    next_cursor?: string;
}

export default function MeProfilePage() {
    const router = useRouter();
    const { profile, isLoading, error, fetchProfile } = useProfileStore();

    // Posts state
    const [posts, setPosts] = useState<GridPost[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [isLoadingPosts, setIsLoadingPosts] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [initialPostsLoaded, setInitialPostsLoaded] = useState(false);

    // Sentinel ref for infinite scroll
    const loadMoreRef = useRef<HTMLDivElement>(null);

    // Fetch posts with cursor pagination
    const fetchPosts = useCallback(async (cursor?: string | null) => {
        if (!profile?.user_id) return;
        setIsLoadingPosts(true);

        try {
            let url = ENDPOINTS.POSTS.USER_POSTS(profile.user_id) + "?limit=12";
            if (cursor) {
                url += `&cursor=${encodeURIComponent(cursor)}`;
            }

            const data = await get<PaginatedPostsResponse>(url);

            setPosts(prev => cursor ? [...prev, ...data.items] : data.items);
            setNextCursor(data.next_cursor || null);
            setHasMore(!!data.next_cursor && data.items.length > 0);
        } catch (err) {
            console.error("Failed to load posts:", err);
        } finally {
            setIsLoadingPosts(false);
            setInitialPostsLoaded(true);
        }
    }, [profile?.user_id]);

    // Auth check + fetch profile
    useEffect(() => {
        const token = getToken();
        if (!token) {
            router.push('/signin');
            return;
        }
        fetchProfile();
    }, [fetchProfile, router]);

    // Fetch initial posts once profile is loaded
    useEffect(() => {
        if (profile?.user_id && !initialPostsLoaded) {
            fetchPosts();
        }
    }, [profile?.user_id, initialPostsLoaded, fetchPosts]);

    // Infinite scroll with IntersectionObserver
    useEffect(() => {
        if (!loadMoreRef.current || !hasMore || isLoadingPosts) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !isLoadingPosts && nextCursor) {
                    fetchPosts(nextCursor);
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(loadMoreRef.current);
        return () => observer.disconnect();
    }, [hasMore, isLoadingPosts, nextCursor, fetchPosts]);

    if (isLoading || (!profile && !error)) {
        return (
            <div className="min-h-screen bg-white flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                </div>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="min-h-screen bg-white flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <p className="text-red-500">{error || "Something went wrong."}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Header />

            <main className="flex-1 w-full bg-white pt-8">
                <div className="max-w-[935px] mx-auto w-full">
                    <ProfileHeader user={profile} />
                    <ProfileTabs />
                    <div className="px-4 md:px-0">
                        <PostGrid
                            posts={posts}
                            isLoadingMore={isLoadingPosts}
                            hasMore={hasMore}
                            loadMoreRef={loadMoreRef}
                            username={profile.username}
                            profilePictureUrl={profile.profile_picture_url}
                        />
                    </div>
                </div>
            </main>
        </div>
    );
}
