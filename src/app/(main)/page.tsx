"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import FeedPost, { FeedPostData } from "@/components/feed/FeedPost";
import { get as httpGet, getToken } from "@/service/http";
import { ENDPOINTS } from "@/service/endpoint";

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        const token = getToken();
        if (!token) {
            router.push("/signin");
        }
    }, [router]);

    const [posts, setPosts] = useState<FeedPostData[]>([]);
    const [isLoadingInitial, setIsLoadingInitial] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);

    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    const fetchPosts = useCallback(async (cursor?: string) => {
        try {
            const endpoint = cursor
                ? `${ENDPOINTS.FEED.GLOBAL}?limit=5&cursor=${encodeURIComponent(cursor)}`
                : `${ENDPOINTS.FEED.GLOBAL}?limit=5`;

            const res = await httpGet<{ items: FeedPostData[]; next_cursor?: string }>(endpoint);

            if (res && res.items) {
                if (cursor) {
                    setPosts((prev) => [...prev, ...res.items]);
                } else {
                    setPosts(res.items);
                }

                if (res.items.length === 0 || !res.next_cursor) {
                    setHasMore(false);
                    setNextCursor(null);
                } else {
                    setHasMore(true);
                    setNextCursor(res.next_cursor);
                }
            } else {
                setHasMore(false);
            }
        } catch (error) {
            console.error("Failed to fetch feed:", error);
            setHasMore(false);
        }
    }, []);

    // Initial load
    useEffect(() => {
        let isMounted = true;
        setIsLoadingInitial(true);
        fetchPosts().finally(() => {
            if (isMounted) setIsLoadingInitial(false);
        });
        return () => {
            isMounted = false;
        };
    }, [fetchPosts]);

    // Intersection Observer for infinite scroll
    const handleObserver = useCallback(
        (entries: IntersectionObserverEntry[]) => {
            const target = entries[0];
            if (target.isIntersecting && hasMore && !isLoadingMore && !isLoadingInitial) {
                setIsLoadingMore(true);
                fetchPosts(nextCursor || undefined).finally(() => setIsLoadingMore(false));
            }
        },
        [fetchPosts, hasMore, isLoadingMore, isLoadingInitial, nextCursor]
    );

    useEffect(() => {
        const option = {
            root: null,
            rootMargin: "200px",
            threshold: 0,
        };
        const observer = new IntersectionObserver(handleObserver, option);

        const currentLoader = loadMoreRef.current;
        if (currentLoader) {
            observer.observe(currentLoader);
        }

        return () => {
            if (currentLoader) {
                observer.unobserve(currentLoader);
            }
        };
    }, [handleObserver]);

    const handleUpdatePost = (updatedPost: FeedPostData) => {
        setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
    };

    return (
        <div className="min-h-screen bg-white">
            <Header />

            <main className="max-w-[470px] mx-auto pt-8 pb-20 px-4 sm:px-0">
                {/* Main Feed Column */}
                <div className="w-full">
                    {isLoadingInitial ? (
                        <div className="flex justify-center py-10">
                            <div className="w-8 h-8 border-4 border-gray-200 border-t-gray-500 rounded-full animate-spin" />
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                            <h2 className="text-2xl font-semibold mb-2 text-gray-900">Welcome to Instagram</h2>
                            <p>Follow people to start seeing photos and videos they share.</p>
                        </div>
                    ) : (
                        <>
                            {posts.map((post) => (
                                <FeedPost key={post.id} post={post} onUpdatePost={handleUpdatePost} />
                            ))}

                            {/* Sentinel for infinite scroll */}
                            <div ref={loadMoreRef} className="h-20 flex items-center justify-center">
                                {isLoadingMore && (
                                    <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin" />
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}