import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { AdminStats, AdminUserListResponse, AuthResponse, BanInput, Category, CategoryDetail, Comment, CommentInput, CommentListResponse, DownloadResponse, FeatureInput, GetCategoryParams, GetFeaturedWallpapersParams, GetRelatedWallpapersParams, GetSearchSuggestionsParams, GetTrendingWallpapersParams, GetUserFavoritesParams, GetUserWallpapersParams, HealthStatus, ListAdminUsersParams, ListCommentsParams, ListReportsParams, ListWallpapersParams, ProfileUpdate, ReactionResult, ReportInput, ReportListResponse, SearchWallpapersParams, User, UserLoginInput, UserProfile, UserRegisterInput, Wallpaper, WallpaperDetail, WallpaperInput, WallpaperListResponse } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getRegisterUserUrl: () => string;
/**
 * @summary Register a new user
 */
export declare const registerUser: (userRegisterInput: UserRegisterInput, options?: Parameters<typeof customFetch>[1]) => Promise<AuthResponse>;
export declare const getRegisterUserMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
        data: BodyType<UserRegisterInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
    data: BodyType<UserRegisterInput>;
}, TContext>;
export type RegisterUserMutationResult = NonNullable<Awaited<ReturnType<typeof registerUser>>>;
export type RegisterUserMutationBody = BodyType<UserRegisterInput>;
export type RegisterUserMutationError = ErrorType<void>;
/**
* @summary Register a new user
*/
export declare const useRegisterUser: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof registerUser>>, TError, {
        data: BodyType<UserRegisterInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof registerUser>>, TError, {
    data: BodyType<UserRegisterInput>;
}, TContext>;
export declare const getLoginUserUrl: () => string;
/**
 * @summary Login with email and password
 */
export declare const loginUser: (userLoginInput: UserLoginInput, options?: Parameters<typeof customFetch>[1]) => Promise<AuthResponse>;
export declare const getLoginUserMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
        data: BodyType<UserLoginInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
    data: BodyType<UserLoginInput>;
}, TContext>;
export type LoginUserMutationResult = NonNullable<Awaited<ReturnType<typeof loginUser>>>;
export type LoginUserMutationBody = BodyType<UserLoginInput>;
export type LoginUserMutationError = ErrorType<void>;
/**
* @summary Login with email and password
*/
export declare const useLoginUser: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof loginUser>>, TError, {
        data: BodyType<UserLoginInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof loginUser>>, TError, {
    data: BodyType<UserLoginInput>;
}, TContext>;
export declare const getLogoutUserUrl: () => string;
/**
 * @summary Logout current user
 */
export declare const logoutUser: (options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getLogoutUserMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
export type LogoutUserMutationResult = NonNullable<Awaited<ReturnType<typeof logoutUser>>>;
export type LogoutUserMutationError = ErrorType<unknown>;
/**
* @summary Logout current user
*/
export declare const useLogoutUser: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof logoutUser>>, TError, void, TContext>;
export declare const getGetCurrentUserUrl: () => string;
/**
 * @summary Get current authenticated user
 */
export declare const getCurrentUser: (options?: Parameters<typeof customFetch>[1]) => Promise<User>;
export declare const getGetCurrentUserQueryKey: () => readonly ["/api/auth/me"];
export declare const getGetCurrentUserQueryOptions: <TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCurrentUserQueryResult = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
export type GetCurrentUserQueryError = ErrorType<void>;
/**
 * @summary Get current authenticated user
 */
export declare function useGetCurrentUser<TData = Awaited<ReturnType<typeof getCurrentUser>>, TError = ErrorType<void>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCurrentUser>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListWallpapersUrl: (params?: ListWallpapersParams) => string;
/**
 * @summary List wallpapers with filters and sorting
 */
export declare const listWallpapers: (params?: ListWallpapersParams, options?: Parameters<typeof customFetch>[1]) => Promise<WallpaperListResponse>;
export declare const getListWallpapersQueryKey: (params?: ListWallpapersParams) => readonly ["/api/wallpapers", ...ListWallpapersParams[]];
export declare const getListWallpapersQueryOptions: <TData = Awaited<ReturnType<typeof listWallpapers>>, TError = ErrorType<unknown>>(params?: ListWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listWallpapers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListWallpapersQueryResult = NonNullable<Awaited<ReturnType<typeof listWallpapers>>>;
export type ListWallpapersQueryError = ErrorType<unknown>;
/**
 * @summary List wallpapers with filters and sorting
 */
export declare function useListWallpapers<TData = Awaited<ReturnType<typeof listWallpapers>>, TError = ErrorType<unknown>>(params?: ListWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateWallpaperUrl: () => string;
/**
 * @summary Upload a new wallpaper
 */
export declare const createWallpaper: (wallpaperInput: WallpaperInput, options?: Parameters<typeof customFetch>[1]) => Promise<Wallpaper>;
export declare const getCreateWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createWallpaper>>, TError, {
        data: BodyType<WallpaperInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createWallpaper>>, TError, {
    data: BodyType<WallpaperInput>;
}, TContext>;
export type CreateWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof createWallpaper>>>;
export type CreateWallpaperMutationBody = BodyType<WallpaperInput>;
export type CreateWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Upload a new wallpaper
*/
export declare const useCreateWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createWallpaper>>, TError, {
        data: BodyType<WallpaperInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createWallpaper>>, TError, {
    data: BodyType<WallpaperInput>;
}, TContext>;
export declare const getGetTrendingWallpapersUrl: (params?: GetTrendingWallpapersParams) => string;
/**
 * @summary Get trending wallpapers
 */
export declare const getTrendingWallpapers: (params?: GetTrendingWallpapersParams, options?: Parameters<typeof customFetch>[1]) => Promise<Wallpaper[]>;
export declare const getGetTrendingWallpapersQueryKey: (params?: GetTrendingWallpapersParams) => readonly ["/api/wallpapers/trending", ...GetTrendingWallpapersParams[]];
export declare const getGetTrendingWallpapersQueryOptions: <TData = Awaited<ReturnType<typeof getTrendingWallpapers>>, TError = ErrorType<unknown>>(params?: GetTrendingWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTrendingWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getTrendingWallpapers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetTrendingWallpapersQueryResult = NonNullable<Awaited<ReturnType<typeof getTrendingWallpapers>>>;
export type GetTrendingWallpapersQueryError = ErrorType<unknown>;
/**
 * @summary Get trending wallpapers
 */
export declare function useGetTrendingWallpapers<TData = Awaited<ReturnType<typeof getTrendingWallpapers>>, TError = ErrorType<unknown>>(params?: GetTrendingWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTrendingWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetFeaturedWallpapersUrl: (params?: GetFeaturedWallpapersParams) => string;
/**
 * @summary Get featured/curated wallpapers
 */
export declare const getFeaturedWallpapers: (params?: GetFeaturedWallpapersParams, options?: Parameters<typeof customFetch>[1]) => Promise<Wallpaper[]>;
export declare const getGetFeaturedWallpapersQueryKey: (params?: GetFeaturedWallpapersParams) => readonly ["/api/wallpapers/featured", ...GetFeaturedWallpapersParams[]];
export declare const getGetFeaturedWallpapersQueryOptions: <TData = Awaited<ReturnType<typeof getFeaturedWallpapers>>, TError = ErrorType<unknown>>(params?: GetFeaturedWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getFeaturedWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getFeaturedWallpapers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetFeaturedWallpapersQueryResult = NonNullable<Awaited<ReturnType<typeof getFeaturedWallpapers>>>;
export type GetFeaturedWallpapersQueryError = ErrorType<unknown>;
/**
 * @summary Get featured/curated wallpapers
 */
export declare function useGetFeaturedWallpapers<TData = Awaited<ReturnType<typeof getFeaturedWallpapers>>, TError = ErrorType<unknown>>(params?: GetFeaturedWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getFeaturedWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetWallpaperUrl: (id: number) => string;
/**
 * @summary Get wallpaper by ID
 */
export declare const getWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<WallpaperDetail>;
export declare const getGetWallpaperQueryKey: (id: number) => readonly [`/api/wallpapers/${number}`];
export declare const getGetWallpaperQueryOptions: <TData = Awaited<ReturnType<typeof getWallpaper>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWallpaper>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getWallpaper>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetWallpaperQueryResult = NonNullable<Awaited<ReturnType<typeof getWallpaper>>>;
export type GetWallpaperQueryError = ErrorType<void>;
/**
 * @summary Get wallpaper by ID
 */
export declare function useGetWallpaper<TData = Awaited<ReturnType<typeof getWallpaper>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getWallpaper>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getDeleteWallpaperUrl: (id: number) => string;
/**
 * @summary Delete a wallpaper
 */
export declare const deleteWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeleteWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteWallpaper>>, TError, {
    id: number;
}, TContext>;
export type DeleteWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof deleteWallpaper>>>;
export type DeleteWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Delete a wallpaper
*/
export declare const useDeleteWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteWallpaper>>, TError, {
    id: number;
}, TContext>;
export declare const getLikeWallpaperUrl: (id: number) => string;
/**
 * @summary Like a wallpaper
 */
export declare const likeWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<ReactionResult>;
export declare const getLikeWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof likeWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof likeWallpaper>>, TError, {
    id: number;
}, TContext>;
export type LikeWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof likeWallpaper>>>;
export type LikeWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Like a wallpaper
*/
export declare const useLikeWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof likeWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof likeWallpaper>>, TError, {
    id: number;
}, TContext>;
export declare const getDislikeWallpaperUrl: (id: number) => string;
/**
 * @summary Dislike a wallpaper
 */
export declare const dislikeWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<ReactionResult>;
export declare const getDislikeWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof dislikeWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof dislikeWallpaper>>, TError, {
    id: number;
}, TContext>;
export type DislikeWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof dislikeWallpaper>>>;
export type DislikeWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Dislike a wallpaper
*/
export declare const useDislikeWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof dislikeWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof dislikeWallpaper>>, TError, {
    id: number;
}, TContext>;
export declare const getRemoveReactionUrl: (id: number) => string;
/**
 * @summary Remove like or dislike reaction
 */
export declare const removeReaction: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<ReactionResult>;
export declare const getRemoveReactionMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof removeReaction>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof removeReaction>>, TError, {
    id: number;
}, TContext>;
export type RemoveReactionMutationResult = NonNullable<Awaited<ReturnType<typeof removeReaction>>>;
export type RemoveReactionMutationError = ErrorType<unknown>;
/**
* @summary Remove like or dislike reaction
*/
export declare const useRemoveReaction: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof removeReaction>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof removeReaction>>, TError, {
    id: number;
}, TContext>;
export declare const getDownloadWallpaperUrl: (id: number) => string;
/**
 * @summary Record a download and get download URL
 */
export declare const downloadWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<DownloadResponse>;
export declare const getDownloadWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof downloadWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof downloadWallpaper>>, TError, {
    id: number;
}, TContext>;
export type DownloadWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof downloadWallpaper>>>;
export type DownloadWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Record a download and get download URL
*/
export declare const useDownloadWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof downloadWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof downloadWallpaper>>, TError, {
    id: number;
}, TContext>;
export declare const getFavoriteWallpaperUrl: (id: number) => string;
/**
 * @summary Add wallpaper to favorites
 */
export declare const favoriteWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getFavoriteWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof favoriteWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof favoriteWallpaper>>, TError, {
    id: number;
}, TContext>;
export type FavoriteWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof favoriteWallpaper>>>;
export type FavoriteWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Add wallpaper to favorites
*/
export declare const useFavoriteWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof favoriteWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof favoriteWallpaper>>, TError, {
    id: number;
}, TContext>;
export declare const getUnfavoriteWallpaperUrl: (id: number) => string;
/**
 * @summary Remove wallpaper from favorites
 */
export declare const unfavoriteWallpaper: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getUnfavoriteWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof unfavoriteWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof unfavoriteWallpaper>>, TError, {
    id: number;
}, TContext>;
export type UnfavoriteWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof unfavoriteWallpaper>>>;
export type UnfavoriteWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Remove wallpaper from favorites
*/
export declare const useUnfavoriteWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof unfavoriteWallpaper>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof unfavoriteWallpaper>>, TError, {
    id: number;
}, TContext>;
export declare const getReportWallpaperUrl: (id: number) => string;
/**
 * @summary Report a wallpaper
 */
export declare const reportWallpaper: (id: number, reportInput: ReportInput, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getReportWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof reportWallpaper>>, TError, {
        id: number;
        data: BodyType<ReportInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof reportWallpaper>>, TError, {
    id: number;
    data: BodyType<ReportInput>;
}, TContext>;
export type ReportWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof reportWallpaper>>>;
export type ReportWallpaperMutationBody = BodyType<ReportInput>;
export type ReportWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Report a wallpaper
*/
export declare const useReportWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof reportWallpaper>>, TError, {
        id: number;
        data: BodyType<ReportInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof reportWallpaper>>, TError, {
    id: number;
    data: BodyType<ReportInput>;
}, TContext>;
export declare const getGetRelatedWallpapersUrl: (id: number, params?: GetRelatedWallpapersParams) => string;
/**
 * @summary Get related wallpapers
 */
export declare const getRelatedWallpapers: (id: number, params?: GetRelatedWallpapersParams, options?: Parameters<typeof customFetch>[1]) => Promise<Wallpaper[]>;
export declare const getGetRelatedWallpapersQueryKey: (id: number, params?: GetRelatedWallpapersParams) => readonly [`/api/wallpapers/${number}/related`, ...GetRelatedWallpapersParams[]];
export declare const getGetRelatedWallpapersQueryOptions: <TData = Awaited<ReturnType<typeof getRelatedWallpapers>>, TError = ErrorType<unknown>>(id: number, params?: GetRelatedWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getRelatedWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getRelatedWallpapers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetRelatedWallpapersQueryResult = NonNullable<Awaited<ReturnType<typeof getRelatedWallpapers>>>;
export type GetRelatedWallpapersQueryError = ErrorType<unknown>;
/**
 * @summary Get related wallpapers
 */
export declare function useGetRelatedWallpapers<TData = Awaited<ReturnType<typeof getRelatedWallpapers>>, TError = ErrorType<unknown>>(id: number, params?: GetRelatedWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getRelatedWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListCommentsUrl: (id: number, params?: ListCommentsParams) => string;
/**
 * @summary List comments for a wallpaper
 */
export declare const listComments: (id: number, params?: ListCommentsParams, options?: Parameters<typeof customFetch>[1]) => Promise<CommentListResponse>;
export declare const getListCommentsQueryKey: (id: number, params?: ListCommentsParams) => readonly [`/api/wallpapers/${number}/comments`, ...ListCommentsParams[]];
export declare const getListCommentsQueryOptions: <TData = Awaited<ReturnType<typeof listComments>>, TError = ErrorType<unknown>>(id: number, params?: ListCommentsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listComments>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listComments>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListCommentsQueryResult = NonNullable<Awaited<ReturnType<typeof listComments>>>;
export type ListCommentsQueryError = ErrorType<unknown>;
/**
 * @summary List comments for a wallpaper
 */
export declare function useListComments<TData = Awaited<ReturnType<typeof listComments>>, TError = ErrorType<unknown>>(id: number, params?: ListCommentsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listComments>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateCommentUrl: (id: number) => string;
/**
 * @summary Post a comment on a wallpaper
 */
export declare const createComment: (id: number, commentInput: CommentInput, options?: Parameters<typeof customFetch>[1]) => Promise<Comment>;
export declare const getCreateCommentMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createComment>>, TError, {
        id: number;
        data: BodyType<CommentInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createComment>>, TError, {
    id: number;
    data: BodyType<CommentInput>;
}, TContext>;
export type CreateCommentMutationResult = NonNullable<Awaited<ReturnType<typeof createComment>>>;
export type CreateCommentMutationBody = BodyType<CommentInput>;
export type CreateCommentMutationError = ErrorType<unknown>;
/**
* @summary Post a comment on a wallpaper
*/
export declare const useCreateComment: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createComment>>, TError, {
        id: number;
        data: BodyType<CommentInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createComment>>, TError, {
    id: number;
    data: BodyType<CommentInput>;
}, TContext>;
export declare const getDeleteCommentUrl: (commentId: number) => string;
/**
 * @summary Delete a comment
 */
export declare const deleteComment: (commentId: number, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeleteCommentMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteComment>>, TError, {
        commentId: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteComment>>, TError, {
    commentId: number;
}, TContext>;
export type DeleteCommentMutationResult = NonNullable<Awaited<ReturnType<typeof deleteComment>>>;
export type DeleteCommentMutationError = ErrorType<unknown>;
/**
* @summary Delete a comment
*/
export declare const useDeleteComment: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteComment>>, TError, {
        commentId: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof deleteComment>>, TError, {
    commentId: number;
}, TContext>;
export declare const getGetUserProfileUrl: (username: string) => string;
/**
 * @summary Get user profile by username
 */
export declare const getUserProfile: (username: string, options?: Parameters<typeof customFetch>[1]) => Promise<UserProfile>;
export declare const getGetUserProfileQueryKey: (username: string) => readonly [`/api/users/${string}`];
export declare const getGetUserProfileQueryOptions: <TData = Awaited<ReturnType<typeof getUserProfile>>, TError = ErrorType<void>>(username: string, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserProfile>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getUserProfile>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetUserProfileQueryResult = NonNullable<Awaited<ReturnType<typeof getUserProfile>>>;
export type GetUserProfileQueryError = ErrorType<void>;
/**
 * @summary Get user profile by username
 */
export declare function useGetUserProfile<TData = Awaited<ReturnType<typeof getUserProfile>>, TError = ErrorType<void>>(username: string, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserProfile>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetUserWallpapersUrl: (username: string, params?: GetUserWallpapersParams) => string;
/**
 * @summary Get wallpapers uploaded by a user
 */
export declare const getUserWallpapers: (username: string, params?: GetUserWallpapersParams, options?: Parameters<typeof customFetch>[1]) => Promise<WallpaperListResponse>;
export declare const getGetUserWallpapersQueryKey: (username: string, params?: GetUserWallpapersParams) => readonly [`/api/users/${string}/wallpapers`, ...GetUserWallpapersParams[]];
export declare const getGetUserWallpapersQueryOptions: <TData = Awaited<ReturnType<typeof getUserWallpapers>>, TError = ErrorType<unknown>>(username: string, params?: GetUserWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getUserWallpapers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetUserWallpapersQueryResult = NonNullable<Awaited<ReturnType<typeof getUserWallpapers>>>;
export type GetUserWallpapersQueryError = ErrorType<unknown>;
/**
 * @summary Get wallpapers uploaded by a user
 */
export declare function useGetUserWallpapers<TData = Awaited<ReturnType<typeof getUserWallpapers>>, TError = ErrorType<unknown>>(username: string, params?: GetUserWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getUpdateProfileUrl: () => string;
/**
 * @summary Update current user profile
 */
export declare const updateProfile: (profileUpdate: ProfileUpdate, options?: Parameters<typeof customFetch>[1]) => Promise<User>;
export declare const getUpdateProfileMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, {
        data: BodyType<ProfileUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, {
    data: BodyType<ProfileUpdate>;
}, TContext>;
export type UpdateProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateProfile>>>;
export type UpdateProfileMutationBody = BodyType<ProfileUpdate>;
export type UpdateProfileMutationError = ErrorType<unknown>;
/**
* @summary Update current user profile
*/
export declare const useUpdateProfile: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateProfile>>, TError, {
        data: BodyType<ProfileUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateProfile>>, TError, {
    data: BodyType<ProfileUpdate>;
}, TContext>;
export declare const getGetUserFavoritesUrl: (params?: GetUserFavoritesParams) => string;
/**
 * @summary Get current user's favorited wallpapers
 */
export declare const getUserFavorites: (params?: GetUserFavoritesParams, options?: Parameters<typeof customFetch>[1]) => Promise<WallpaperListResponse>;
export declare const getGetUserFavoritesQueryKey: (params?: GetUserFavoritesParams) => readonly ["/api/users/me/favorites", ...GetUserFavoritesParams[]];
export declare const getGetUserFavoritesQueryOptions: <TData = Awaited<ReturnType<typeof getUserFavorites>>, TError = ErrorType<unknown>>(params?: GetUserFavoritesParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserFavorites>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getUserFavorites>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetUserFavoritesQueryResult = NonNullable<Awaited<ReturnType<typeof getUserFavorites>>>;
export type GetUserFavoritesQueryError = ErrorType<unknown>;
/**
 * @summary Get current user's favorited wallpapers
 */
export declare function useGetUserFavorites<TData = Awaited<ReturnType<typeof getUserFavorites>>, TError = ErrorType<unknown>>(params?: GetUserFavoritesParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getUserFavorites>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListCategoriesUrl: () => string;
/**
 * @summary List all categories with counts
 */
export declare const listCategories: (options?: Parameters<typeof customFetch>[1]) => Promise<Category[]>;
export declare const getListCategoriesQueryKey: () => readonly ["/api/categories"];
export declare const getListCategoriesQueryOptions: <TData = Awaited<ReturnType<typeof listCategories>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listCategories>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listCategories>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListCategoriesQueryResult = NonNullable<Awaited<ReturnType<typeof listCategories>>>;
export type ListCategoriesQueryError = ErrorType<unknown>;
/**
 * @summary List all categories with counts
 */
export declare function useListCategories<TData = Awaited<ReturnType<typeof listCategories>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listCategories>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetCategoryUrl: (slug: string, params?: GetCategoryParams) => string;
/**
 * @summary Get category details with wallpapers
 */
export declare const getCategory: (slug: string, params?: GetCategoryParams, options?: Parameters<typeof customFetch>[1]) => Promise<CategoryDetail>;
export declare const getGetCategoryQueryKey: (slug: string, params?: GetCategoryParams) => readonly [`/api/categories/${string}`, ...GetCategoryParams[]];
export declare const getGetCategoryQueryOptions: <TData = Awaited<ReturnType<typeof getCategory>>, TError = ErrorType<unknown>>(slug: string, params?: GetCategoryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCategory>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCategory>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCategoryQueryResult = NonNullable<Awaited<ReturnType<typeof getCategory>>>;
export type GetCategoryQueryError = ErrorType<unknown>;
/**
 * @summary Get category details with wallpapers
 */
export declare function useGetCategory<TData = Awaited<ReturnType<typeof getCategory>>, TError = ErrorType<unknown>>(slug: string, params?: GetCategoryParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCategory>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getSearchWallpapersUrl: (params: SearchWallpapersParams) => string;
/**
 * @summary Search wallpapers
 */
export declare const searchWallpapers: (params: SearchWallpapersParams, options?: Parameters<typeof customFetch>[1]) => Promise<WallpaperListResponse>;
export declare const getSearchWallpapersQueryKey: (params?: SearchWallpapersParams) => readonly ["/api/search", ...SearchWallpapersParams[]];
export declare const getSearchWallpapersQueryOptions: <TData = Awaited<ReturnType<typeof searchWallpapers>>, TError = ErrorType<unknown>>(params: SearchWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof searchWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof searchWallpapers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type SearchWallpapersQueryResult = NonNullable<Awaited<ReturnType<typeof searchWallpapers>>>;
export type SearchWallpapersQueryError = ErrorType<unknown>;
/**
 * @summary Search wallpapers
 */
export declare function useSearchWallpapers<TData = Awaited<ReturnType<typeof searchWallpapers>>, TError = ErrorType<unknown>>(params: SearchWallpapersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof searchWallpapers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetSearchSuggestionsUrl: (params: GetSearchSuggestionsParams) => string;
/**
 * @summary Get autocomplete suggestions
 */
export declare const getSearchSuggestions: (params: GetSearchSuggestionsParams, options?: Parameters<typeof customFetch>[1]) => Promise<string[]>;
export declare const getGetSearchSuggestionsQueryKey: (params?: GetSearchSuggestionsParams) => readonly ["/api/search/suggestions", ...GetSearchSuggestionsParams[]];
export declare const getGetSearchSuggestionsQueryOptions: <TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<unknown>>(params: GetSearchSuggestionsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetSearchSuggestionsQueryResult = NonNullable<Awaited<ReturnType<typeof getSearchSuggestions>>>;
export type GetSearchSuggestionsQueryError = ErrorType<unknown>;
/**
 * @summary Get autocomplete suggestions
 */
export declare function useGetSearchSuggestions<TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<unknown>>(params: GetSearchSuggestionsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getGetAdminStatsUrl: () => string;
/**
 * @summary Get admin dashboard statistics
 */
export declare const getAdminStats: (options?: Parameters<typeof customFetch>[1]) => Promise<AdminStats>;
export declare const getGetAdminStatsQueryKey: () => readonly ["/api/admin/stats"];
export declare const getGetAdminStatsQueryOptions: <TData = Awaited<ReturnType<typeof getAdminStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getAdminStats>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetAdminStatsQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminStats>>>;
export type GetAdminStatsQueryError = ErrorType<unknown>;
/**
 * @summary Get admin dashboard statistics
 */
export declare function useGetAdminStats<TData = Awaited<ReturnType<typeof getAdminStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getAdminStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListReportsUrl: (params?: ListReportsParams) => string;
/**
 * @summary List pending content reports
 */
export declare const listReports: (params?: ListReportsParams, options?: Parameters<typeof customFetch>[1]) => Promise<ReportListResponse>;
export declare const getListReportsQueryKey: (params?: ListReportsParams) => readonly ["/api/admin/reports", ...ListReportsParams[]];
export declare const getListReportsQueryOptions: <TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorType<unknown>>(params?: ListReportsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListReportsQueryResult = NonNullable<Awaited<ReturnType<typeof listReports>>>;
export type ListReportsQueryError = ErrorType<unknown>;
/**
 * @summary List pending content reports
 */
export declare function useListReports<TData = Awaited<ReturnType<typeof listReports>>, TError = ErrorType<unknown>>(params?: ListReportsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listReports>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getListAdminUsersUrl: (params?: ListAdminUsersParams) => string;
/**
 * @summary List all users (admin)
 */
export declare const listAdminUsers: (params?: ListAdminUsersParams, options?: Parameters<typeof customFetch>[1]) => Promise<AdminUserListResponse>;
export declare const getListAdminUsersQueryKey: (params?: ListAdminUsersParams) => readonly ["/api/admin/users", ...ListAdminUsersParams[]];
export declare const getListAdminUsersQueryOptions: <TData = Awaited<ReturnType<typeof listAdminUsers>>, TError = ErrorType<unknown>>(params?: ListAdminUsersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listAdminUsers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listAdminUsers>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListAdminUsersQueryResult = NonNullable<Awaited<ReturnType<typeof listAdminUsers>>>;
export type ListAdminUsersQueryError = ErrorType<unknown>;
/**
 * @summary List all users (admin)
 */
export declare function useListAdminUsers<TData = Awaited<ReturnType<typeof listAdminUsers>>, TError = ErrorType<unknown>>(params?: ListAdminUsersParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listAdminUsers>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getBanUserUrl: (userId: number) => string;
/**
 * @summary Ban a user
 */
export declare const banUser: (userId: number, banInput: BanInput, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getBanUserMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof banUser>>, TError, {
        userId: number;
        data: BodyType<BanInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof banUser>>, TError, {
    userId: number;
    data: BodyType<BanInput>;
}, TContext>;
export type BanUserMutationResult = NonNullable<Awaited<ReturnType<typeof banUser>>>;
export type BanUserMutationBody = BodyType<BanInput>;
export type BanUserMutationError = ErrorType<unknown>;
/**
* @summary Ban a user
*/
export declare const useBanUser: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof banUser>>, TError, {
        userId: number;
        data: BodyType<BanInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof banUser>>, TError, {
    userId: number;
    data: BodyType<BanInput>;
}, TContext>;
export declare const getFeatureWallpaperUrl: (id: number) => string;
/**
 * @summary Feature or unfeature a wallpaper
 */
export declare const featureWallpaper: (id: number, featureInput: FeatureInput, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getFeatureWallpaperMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof featureWallpaper>>, TError, {
        id: number;
        data: BodyType<FeatureInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof featureWallpaper>>, TError, {
    id: number;
    data: BodyType<FeatureInput>;
}, TContext>;
export type FeatureWallpaperMutationResult = NonNullable<Awaited<ReturnType<typeof featureWallpaper>>>;
export type FeatureWallpaperMutationBody = BodyType<FeatureInput>;
export type FeatureWallpaperMutationError = ErrorType<unknown>;
/**
* @summary Feature or unfeature a wallpaper
*/
export declare const useFeatureWallpaper: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof featureWallpaper>>, TError, {
        id: number;
        data: BodyType<FeatureInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof featureWallpaper>>, TError, {
    id: number;
    data: BodyType<FeatureInput>;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map