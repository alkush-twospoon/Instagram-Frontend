"use client";
import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useProfileStore } from '@/store/profile-store';
import { useAuthStore } from '@/store/auth-store';
import Link from 'next/link';

export default function UserDropdown() {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { profile, fetchProfile } = useProfileStore();
    const logout = useAuthStore((s) => s.logout);

    // Fetch profile on mount (no-op if already fetched)
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        logout();
        useProfileStore.getState().clear();
        setIsOpen(false);
        router.push('/signin');
    };

    const initial = profile?.username?.charAt(0).toUpperCase() || 'U';

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-center w-10 h-10 rounded-full overflow-hidden border border-gray-200 hover:border-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
            >
                {profile?.profile_picture_url ? (
                    <img
                        src={profile.profile_picture_url}
                        alt={profile.username}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="bg-indigo-500 w-full h-full flex items-center justify-center text-white font-semibold">
                        {initial}
                    </div>
                )}
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="py-1">
                        <Link
                            href="/me"
                            onClick={() => setIsOpen(false)}
                            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                        >
                            <User className="mr-3 h-4 w-4 text-gray-400" />
                            My Profile
                        </Link>
                        <button className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                            <Settings className="mr-3 h-4 w-4 text-gray-400" />
                            Settings
                        </button>
                    </div>

                    <div className="border-t border-gray-100 py-1">
                        <button
                            onClick={handleLogout}
                            className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                            <LogOut className="mr-3 h-4 w-4 text-red-500" />
                            Sign Out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
