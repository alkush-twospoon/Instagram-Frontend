"use client";

import React, { useState, useRef } from "react";
import { X, Camera, Loader2 } from "lucide-react";
import type { ProfileData } from "./ProfileHeader";

interface EditProfileDialogProps {
    isOpen: boolean;
    onClose: () => void;
    user: ProfileData;
    onSave: (updatedData: Partial<ProfileData>) => Promise<void>;
}

export default function EditProfileDialog({ isOpen, onClose, user, onSave }: EditProfileDialogProps) {
    const [username, setUsername] = useState(user.username);
    const [bio, setBio] = useState(user.bio || "");
    const [previewUrl, setPreviewUrl] = useState<string | null>(user.profile_picture_url || null);

    // We will store the actual file when we connect S3, but for now just the preview URL
    const [isSaving, setIsSaving] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        let finalImageUrl = previewUrl; // Use existing if no new file is uploaded

        try {
            if (selectedFile) {
                // 1. Get presigned URL
                const { post } = await import("@/service/http");
                const { ENDPOINTS } = await import("@/service/endpoint");

                interface PresignResponse {
                    upload_url: string;
                    file_key: string;
                }

                const presignRes = await post<PresignResponse>(ENDPOINTS.UPLOADS.PRESIGN, {
                    upload_type: "profile_picture",
                    content_type: selectedFile.type,
                    content_length: selectedFile.size
                });

                // 2. Upload directly to S3 (DO Spaces)
                // Use native fetch to bypass axios interceptors inserting our Bearer token
                const uploadRes = await fetch(presignRes.upload_url, {
                    method: "PUT",
                    body: selectedFile,
                    headers: {
                        "Content-Type": selectedFile.type,
                        "x-amz-acl": "public-read"
                    }
                });

                if (!uploadRes.ok) {
                    throw new Error("Failed to upload image to storage");
                }

                // Wait, S3 is done, our backend expects just the fileKey
                finalImageUrl = presignRes.file_key;
            }

            // 3. Update the user profile
            await onSave({
                username,
                bio,
                // Only send profile_picture_url if it changed (which will now be the file_key)
                ...(selectedFile ? { profile_picture_url: finalImageUrl } : {})
            });

            onClose();
        } catch (error) {
            console.error("Failed to save profile:", error);
            alert("Failed to save profile. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-white rounded-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-900 text-lg">Edit Profile</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900 transition-colors p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 overflow-y-auto flex-1 custom-scrollbar">

                    {/* Profile Picture Upload */}
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                            <div className="w-24 h-24 rounded-full overflow-hidden border border-gray-200 bg-gray-100">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-indigo-500 flex items-center justify-center text-white text-4xl font-semibold">
                                        {username ? username.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                )}
                            </div>
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/jpeg, image/png, image/webp"
                            onChange={handleFileChange}
                        />
                        <button
                            className="text-blue-500 font-semibold text-sm mt-3 hover:text-blue-700"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            Change profile photo
                        </button>
                    </div>

                    {/* Username Field */}
                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-900 mb-1">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gray-400 transition-colors"
                            placeholder="Username"
                        />
                    </div>

                    {/* Bio Field */}
                    <div className="mb-2">
                        <label className="block text-sm font-semibold text-gray-900 mb-1">Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gray-400 transition-colors resize-none h-24 custom-scrollbar"
                            placeholder="Write something about yourself..."
                            maxLength={150}
                        />
                        <div className="text-right text-xs text-gray-500 mt-1">
                            {bio.length} / 150
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="border-t border-gray-200 p-4 flex justify-end gap-3 bg-gray-50">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 font-semibold text-gray-700 hover:text-gray-900 bg-white border border-gray-300 rounded-lg transition-colors"
                        disabled={isSaving}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving || !username.trim()}
                        className="px-6 py-2 font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]"
                    >
                        {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}
