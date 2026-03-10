"use client";

import React, { useState, useRef, useCallback } from "react";
import { X, ImagePlus, Loader2 } from "lucide-react";
import { post } from "@/service/http";
import { ENDPOINTS } from "@/service/endpoint";

interface CreatePostDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onPostCreated?: () => void;
}

interface PresignResponse {
    upload_url: string;
    file_key: string;
}

interface PostResponse {
    id: string;
    user_id: string;
    image_url: string;
    caption?: string;
    created_at: string;
    updated_at: string;
}

export default function CreatePostDialog({ isOpen, onClose, onPostCreated }: CreatePostDialogProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [caption, setCaption] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const resetForm = useCallback(() => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setCaption("");
        setIsSubmitting(false);
        setDragActive(false);
    }, []);

    if (!isOpen) return null;

    const handleFileSelect = (file: File) => {
        if (!file.type.startsWith("image/")) return;
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFileSelect(file);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileSelect(file);
    };

    const handleSubmit = async () => {
        if (!selectedFile) return;
        setIsSubmitting(true);

        try {
            // 1. Get presigned URL for post image
            const presignRes = await post<PresignResponse>(ENDPOINTS.UPLOADS.PRESIGN, {
                upload_type: "post",
                content_type: selectedFile.type,
                content_length: selectedFile.size,
            });

            // 2. Upload to S3 (DO Spaces)
            const uploadRes = await fetch(presignRes.upload_url, {
                method: "PUT",
                body: selectedFile,
                headers: {
                    "Content-Type": selectedFile.type,
                    "x-amz-acl": "public-read",
                },
            });

            if (!uploadRes.ok) {
                throw new Error("Failed to upload image");
            }

            // 3. Create the post record in the database
            await post<PostResponse>(ENDPOINTS.POSTS.CREATE, {
                image_url: presignRes.file_key,
                caption: caption || undefined,
            });

            resetForm();
            onClose();
            onPostCreated?.();
        } catch (error) {
            console.error("Failed to create post:", error);
            alert("Failed to create post. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-white rounded-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-900 text-lg">Create new post</h2>
                    <button onClick={handleClose} className="text-gray-500 hover:text-gray-900 transition-colors p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto">
                    {!previewUrl ? (
                        /* Upload Zone */
                        <div
                            className={`flex flex-col items-center justify-center p-8 min-h-[300px] transition-colors ${dragActive ? "bg-blue-50" : "bg-white"
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                                <ImagePlus className="w-10 h-10 text-gray-400" />
                            </div>
                            <p className="text-xl text-gray-800 font-light mb-1">Drag photos here</p>
                            <p className="text-sm text-gray-400 mb-6">or</p>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-2 rounded-lg text-sm transition-colors"
                            >
                                Select from computer
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/jpeg, image/png, image/webp"
                                onChange={handleFileChange}
                            />
                        </div>
                    ) : (
                        /* Preview + Caption */
                        <div className="flex flex-col">
                            {/* Image Preview */}
                            <div className="relative w-full aspect-square bg-black flex items-center justify-center overflow-hidden">
                                <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                                {/* Change Image Button */}
                                <button
                                    onClick={() => {
                                        setSelectedFile(null);
                                        setPreviewUrl(null);
                                    }}
                                    className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Caption Input */}
                            <div className="p-4 border-t border-gray-200">
                                <textarea
                                    value={caption}
                                    onChange={(e) => setCaption(e.target.value)}
                                    placeholder="Write a caption..."
                                    className="w-full bg-transparent text-gray-900 placeholder-gray-400 resize-none focus:outline-none text-sm h-24"
                                    maxLength={2200}
                                />
                                <div className="flex items-center justify-between text-xs text-gray-400 mt-1">
                                    <span>{caption.length} / 2,200</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {previewUrl && (
                    <div className="border-t border-gray-200 p-4 flex justify-end gap-3 bg-gray-50">
                        <button
                            onClick={handleClose}
                            className="px-4 py-2 font-semibold text-gray-700 hover:text-gray-900 bg-white border border-gray-300 rounded-lg transition-colors"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting || !selectedFile}
                            className="px-6 py-2 font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]"
                        >
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Share"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
