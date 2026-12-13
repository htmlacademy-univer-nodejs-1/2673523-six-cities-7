import store from '../store';

import type { Offer, OfferPreview, Comment, City, SortName, User } from './types';
import { AuthorizationStatus, SubmitStatus } from '../const';


export type SiteData = {
    offers: OfferPreview[];
    isOffersLoading: boolean;
    offer: Offer | null;
    isOfferLoading: boolean;
    offerRequestId?: string;
    offerError?: number;
    favoriteOffers: OfferPreview[];
    favoritesRequestId?: string;
    isFavoriteOffersLoading: boolean;
    premiumOffers: OfferPreview[];
    premiumRequestId?: string;
    comments: Comment[];
    commentsOfferId?: string;
    commentsRequestId?: string;
    isCommentsLoading: boolean;
    commentStatus: SubmitStatus;
};

export type SiteProcess = {
    city: City;
    sorting: SortName;
}

export type UserProcess = {
    authorizationStatus: AuthorizationStatus;
    user: User | null;
}

export type State = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
