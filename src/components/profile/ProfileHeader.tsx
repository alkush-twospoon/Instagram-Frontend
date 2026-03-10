"use client";

import React, { useState } from 'react';
import { Settings, Plus } from 'lucide-react';
import EditProfileDialog from './EditProfileDialog';
import { useProfileStore } from '@/store/profile-store';

export interface ProfileData {
    user_id: string;
    username: string;
    bio?: string | null;
    profile_picture_url?: string | null;
    created_at: string;
}

export default function ProfileHeader({ user }: { user: ProfileData }) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { updateProfile } = useProfileStore();

    const handleSave = async (updates: Partial<ProfileData>) => {
        await updateProfile(updates);
    };

    return (
        <div className="flex flex-col md:flex-row mb-12 items-center md:items-start px-4">
            {/* Avatar Section */}
            <div className="md:w-1/3 flex justify-center md:justify-start md:ml-10 mb-6 md:mb-0">
                <div className="relative">
                    <div className="w-24 h-24 md:w-36 md:h-36 rounded-full overflow-hidden border border-gray-200">
                        {user.profile_picture_url ? (
                            <img
                                src={user.profile_picture_url}
                                alt={user.username}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-indigo-500 flex items-center justify-center text-white text-4xl font-semibold">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                    {/* Mobile plus icon */}
                    <button className="md:hidden absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-1 border-2 border-white">
                        <Plus className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Info Section */}
            <div className="md:w-2/3 flex flex-col md:items-start items-center md:ml-8 w-full">
                {/* Username & Actions */}
                <div className="flex flex-col md:flex-row items-center gap-4 mb-4 md:mb-6 w-full md:w-auto">
                    <h1 className="text-xl md:text-xl font-medium text-gray-900">{user.username}</h1>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold px-4 py-1.5 rounded-lg text-sm transition-colors cursor-pointer"
                        >
                            Edit profile
                        </button>
                        <button className="text-gray-900 p-1 hover:bg-gray-50 rounded-full transition-colors hidden md:block cursor-pointer">
                            <Settings className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Bio Section */}
                <div className="text-sm md:text-base md:text-left text-center">
                    {user.bio && (
                        <div className="text-gray-900 whitespace-pre-wrap leading-relaxed mb-1">
                            {user.bio}
                        </div>
                    )}
                    <div className="text-xs text-gray-400 mt-2">
                        Joined {new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            <EditProfileDialog
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={user}
                onSave={handleSave}
            />
        </div>
    );
}
