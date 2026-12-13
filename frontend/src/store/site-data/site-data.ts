import { createSlice, isAnyOf } from '@reduxjs/toolkit';

import type { SiteData } from '../../types/state';
import { MAX_COMMENTS, StoreSlice, SubmitStatus } from '../../const';
import {
  fetchOffers, fetchOffer, fetchPremiumOffers, fetchComments, postComment,
  postFavorite, fetchFavoriteOffers, logoutUser,
} from '../action';
import { sessionExpired } from '../user-process/user-process';

const initialState: SiteData = {
  offers: [],
  isOffersLoading: false,
  offer: null,
  isOfferLoading: false,
  favoriteOffers: [],
  isFavoriteOffersLoading: false,
  premiumOffers: [],
  comments: [],
  isCommentsLoading: false,
  commentStatus: SubmitStatus.Still,
};

export const siteData = createSlice({
  name: StoreSlice.SiteData,
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchOffers.pending, (state) => {
        state.isOffersLoading = true;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.offers = action.payload;
        state.isOffersLoading = false;
      })
      .addCase(fetchOffers.rejected, (state) => {
        state.isOffersLoading = false;
      })
      .addCase(fetchFavoriteOffers.pending, (state, { meta }) => {
        state.favoritesRequestId = meta.requestId;
        state.isFavoriteOffersLoading = true;
      })
      .addCase(fetchFavoriteOffers.fulfilled, (state, { meta, payload }) => {
        if (state.favoritesRequestId === meta.requestId) {
          state.favoriteOffers = payload;
        }
      })
      .addCase(fetchOffer.pending, (state, { meta }) => {
        state.offerRequestId = meta.requestId;
        state.isOfferLoading = true;
        state.offerError = undefined;
        if (state.offer?.id !== meta.arg) {
          state.offer = null;
        }
      })
      .addCase(fetchOffer.fulfilled, (state, { meta, payload }) => {
        if (state.offerRequestId === meta.requestId) {
          state.offer = payload;
          state.isOfferLoading = false;
        }
      })
      .addCase(fetchOffer.rejected, (state, { meta, payload }) => {
        if (state.offerRequestId === meta.requestId) {
          state.offerError = payload;
          state.isOfferLoading = false;
        }
      })
      .addCase(fetchPremiumOffers.pending, (state, { meta }) => {
        state.premiumRequestId = meta.requestId;
        state.premiumOffers = [];
      })
      .addCase(fetchPremiumOffers.fulfilled, (state, { meta, payload }) => {
        if (state.premiumRequestId === meta.requestId) {
          state.premiumOffers = payload;
        }
      })
      .addCase(fetchComments.pending, (state, { meta }) => {
        state.commentsRequestId = meta.requestId;
        state.commentsOfferId = meta.arg;
        state.comments = [];
        state.isCommentsLoading = true;
        state.commentStatus = SubmitStatus.Still;
      })
      .addCase(fetchComments.fulfilled, (state, { meta, payload }) => {
        if (state.commentsRequestId === meta.requestId) {
          state.comments = payload;
        }
      })
      .addCase(postComment.pending, (state) => {
        state.commentStatus = SubmitStatus.Pending;
      })
      .addCase(postComment.fulfilled, (state, { meta, payload }) => {
        if (state.commentsOfferId === meta.arg.id) {
          state.comments = [payload, ...state.comments.filter(({ id }) => id !== payload.id)].slice(0, MAX_COMMENTS);
          state.commentStatus = SubmitStatus.Fullfilled;
        }
      })
      .addCase(postComment.rejected, (state, { meta }) => {
        if (state.commentsOfferId === meta.arg.id) {
          state.commentStatus = SubmitStatus.Rejected;
        }
      })
      .addCase(postFavorite.fulfilled, (state, { payload }) => {
        const { id, favorite } = payload;
        const isFavorite = Boolean(favorite);

        state.offers = state.offers.map((offer) => offer.id === id ? { ...offer, isFavorite } : offer);
        state.premiumOffers = state.premiumOffers.map((offer) => offer.id === id ? { ...offer, isFavorite } : offer);
        if (state.offer?.id === id) {
          state.offer.isFavorite = isFavorite;
        }

        state.favoriteOffers = state.favoriteOffers.filter((offer) => offer.id !== id);
        if (favorite) {
          state.favoriteOffers.push(favorite);
        }
      })
      .addMatcher(isAnyOf(fetchFavoriteOffers.fulfilled, fetchFavoriteOffers.rejected), (state, { meta }) => {
        if (state.favoritesRequestId === meta.requestId) {
          state.isFavoriteOffersLoading = false;
        }
      })
      .addMatcher(isAnyOf(fetchComments.fulfilled, fetchComments.rejected), (state, { meta }) => {
        if (state.commentsRequestId === meta.requestId) {
          state.isCommentsLoading = false;
        }
      })
      .addMatcher(isAnyOf(logoutUser.fulfilled, sessionExpired), (state) => {
        state.favoriteOffers = [];
        state.favoritesRequestId = undefined;
        state.isFavoriteOffersLoading = false;
      });
  }
});
