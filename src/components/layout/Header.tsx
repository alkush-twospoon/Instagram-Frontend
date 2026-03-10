"use client";

import React, { useState } from 'react';
import { PlusSquare } from 'lucide-react';
import UserDropdown from './UserDropdown';
import CreatePostDialog from '@/components/post/CreatePostDialog';

export default function Header() {
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    return (
        <>
            <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200 shadow-sm">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
                    <div></div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsCreateOpen(true)}
                            className="text-gray-700 hover:text-gray-900 transition-colors cursor-pointer"
                            title="Create post"
                        >
                            <PlusSquare className="w-6 h-6" />
                        </button>
                        <UserDropdown />
                    </div>
                </div>
            </header>

            <CreatePostDialog
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
            />
        </>
    );
}

