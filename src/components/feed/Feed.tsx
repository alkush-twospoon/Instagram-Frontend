import React from 'react';
import Post, { PostProps } from './Post';

const MOCK_POSTS: PostProps[] = [
    {
        id: '1',
        user: {
            username: 'alex_travels',
        },
        image: 'https://images.unsplash.com/photo-1682687220063-4742bd7fd538?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        likes: 1243,
        caption: 'Exploring the hidden canyons. The light today was absolutely mesmerizing! ✨🏔️',
        timestamp: '2 HOURS AGO'
    },
    {
        id: '2',
        user: {
            username: 'design_inspo',
            avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
        },
        image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        likes: 892,
        caption: 'Minimalist workspace setup. Sometimes less is definitely more. What do you think of this clean desk layout? 💻🪴',
        timestamp: '5 HOURS AGO'
    },
    {
        id: '3',
        user: {
            username: 'foodie_adventures',
        },
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        likes: 3456,
        caption: 'Homemade margherita pizza with fresh basil from the garden. Best slice in town! 🍕🍅',
        timestamp: '1 DAY AGO'
    }
];

export default function Feed() {
    return (
        <div className="flex flex-col items-center w-full py-8 px-4 max-w-2xl mx-auto space-y-4">
            {MOCK_POSTS.map((post) => (
                <Post key={post.id} post={post} />
            ))}
            <div className="py-8 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
        </div>
    );
}
