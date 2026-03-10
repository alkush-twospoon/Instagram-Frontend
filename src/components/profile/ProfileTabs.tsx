import React from 'react';
import { Grid3X3 } from 'lucide-react';

export default function ProfileTabs() {
    return (
        <div className="flex justify-center border-t border-gray-200 mt-4 md:mt-0">
            <div className="flex gap-14">
                {/* POSTS Tab */}
                <button className="flex items-center gap-2 h-[52px] border-t border-gray-900 -mt-px text-gray-900 font-semibold cursor-pointer">
                    <Grid3X3 className="w-4 h-4" strokeWidth={2.5} />
                    <span className="text-xs tracking-widest uppercase hidden md:inline">Posts</span>
                </button>
            </div>
        </div>
    );
}
