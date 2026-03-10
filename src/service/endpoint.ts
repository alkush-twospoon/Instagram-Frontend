// All API endpoint constants — reuse these everywhere instead of hardcoding paths.

export const ENDPOINTS = {
    // Auth
    AUTH: {
        REGISTER: "/auth/register",
        LOGIN: "/auth/login",
    },

    // Users
    USERS: {
        PROFILE: (userID: string) => `/users/${userID}`,
        UPDATE: "/users",
    },

    // Uploads
    UPLOADS: {
        PRESIGN: "/uploads/presign",
    },

    // Posts
    POSTS: {
        PRESIGN: "/posts/presign",
        CREATE: "/posts",
        USER_POSTS: (userID: string) => `/posts/users/${userID}/posts`,
        DELETE: (postID: string) => `/posts/${postID}`,
    },

    // Likes
    LIKES: {
        TOGGLE: (postID: string) => `/likes/${postID}`,
        STATUS: (postID: string) => `/likes/${postID}`,
    },

    // Comments
    COMMENTS: {
        LIST: (postID: string) => `/posts/${postID}/comments`,
        CREATE: (postID: string) => `/posts/${postID}/comments`,
        DELETE: (postID: string, commentID: string) => `/posts/${postID}/comments/${commentID}`,
    },

    // Feed
    FEED: {
        GLOBAL: "/feed",
    },
} as const
