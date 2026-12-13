import type { History } from 'history';
import axios, { AxiosInstance } from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import type {
  AuthResponse, CityName, Comment, CommentAuth, FavoriteAuth,
  NewOffer, Offer, OfferPreview, User, UserAuth, UserRegister,
} from '../types/types';
import { ApiRoute, AppRoute, HttpCode } from '../const';
import { Token } from '../utils';

type Options = {
  extra: { api: AxiosInstance; history: History };
};

export const fetchOffers = createAsyncThunk<OfferPreview[], undefined, Options>(
  'offers/fetch',
  async (_, { extra: { api } }) => {
    const { data } = await api.get<OfferPreview[]>(ApiRoute.Offers);
    return data;
  });

export const fetchFavoriteOffers = createAsyncThunk<OfferPreview[], undefined, Options>(
  'offers/fetch-favorite',
  async (_, { extra: { api } }) => {
    const { data } = await api.get<OfferPreview[]>(ApiRoute.Favorite);
    return data;
  });

export const fetchOffer = createAsyncThunk<Offer, string, Options & { rejectValue: number }>(
  'offer/fetch',
  async (id, { extra: { api }, rejectWithValue }) => {
    try {
      const { data } = await api.get<Offer>(`${ApiRoute.Offers}/${id}`);
      return data;
    } catch (error) {
      return rejectWithValue(axios.isAxiosError(error) ? error.response?.status ?? 0 : 0);
    }
  });

export const postOffer = createAsyncThunk<void, NewOffer, Options>(
  'offer/post-offer',
  async (offer, { extra: { api, history } }) => {
    const { data } = await api.post<Offer>(ApiRoute.Offers, offer);
    history.push(`${AppRoute.Property}/${data.id}`);
  });

export const editOffer = createAsyncThunk<void, { id: string; offer: NewOffer }, Options>(
  'offer/edit-offer',
  async ({ id, offer }, { extra: { api, history } }) => {
    const { data } = await api.patch<Offer>(`${ApiRoute.Offers}/${id}`, offer);
    history.push(`${AppRoute.Property}/${data.id}`);
  });

export const deleteOffer = createAsyncThunk<void, string, Options>(
  'offer/delete-offer',
  async (id, { extra: { api, history }, dispatch }) => {
    await api.delete(`${ApiRoute.Offers}/${id}`);
    dispatch(fetchFavoriteOffers());
    history.push(AppRoute.Root);
  });

export const fetchPremiumOffers = createAsyncThunk<OfferPreview[], CityName, Options>(
  'offers/fetch-premium',
  async (city, { extra: { api } }) => {
    const { data } = await api.get<OfferPreview[]>(ApiRoute.Premium, { params: { city } });
    return data;
  });

export const fetchComments = createAsyncThunk<Comment[], string, Options>(
  'offer/fetch-comments',
  async (id, { extra: { api } }) => {
    const { data } = await api.get<Comment[]>(`${ApiRoute.Offers}/${id}/comments`);
    return data;
  });

export const postComment = createAsyncThunk<Comment, CommentAuth, Options>(
  'offer/post-comment',
  async ({ id, text, rating }, { extra: { api } }) => {
    const { data } = await api.post<Comment>(`${ApiRoute.Offers}/${id}/comments`, { text, rating });
    return data;
  });

export const fetchUserStatus = createAsyncThunk<User, undefined, Options>(
  'user/fetch-status',
  async (_, { extra: { api } }) => {
    const { data } = await api.get<User>(ApiRoute.Login);
    return data;
  });

export const loginUser = createAsyncThunk<User, UserAuth, Options>(
  'user/login',
  async (credentials, { extra: { api } }) => {
    const { data } = await api.post<AuthResponse>(ApiRoute.Login, credentials);
    Token.save(data.token);
    return data.user;
  });

export const logoutUser = createAsyncThunk('user/logout', () => {
  Token.drop();
});

export const registerUser = createAsyncThunk<void, UserRegister, Options>(
  'user/register',
  async ({ email, password, name, avatar, type }, { extra: { api, history } }) => {
    await api.post<User>(ApiRoute.Register, { email, password, name, type });
    if (avatar) {
      try {
        const { data } = await api.post<AuthResponse>(ApiRoute.Login, { email, password });
        const payload = new FormData();
        payload.append('avatar', avatar);
        await api.post(ApiRoute.Avatar, payload, {
          headers: { Authorization: `Bearer ${data.token}` },
        });
      } catch {
        toast.info('Your account was created. You can sign in.');
      }
    }
    history.push(AppRoute.Login);
  });

export const postFavorite = createAsyncThunk<{ id: string; favorite: OfferPreview | null }, FavoriteAuth, Options>(
  'offer/post-favorite',
  async ({ id, status }, { extra: { api, history } }) => {
    try {
      const url = `${ApiRoute.Favorite}/${id}`;
      if (status === 1) {
        const { data } = await api.put<OfferPreview>(url);
        return { id, favorite: data };
      }

      await api.delete(url);
      return { id, favorite: null };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === HttpCode.NoAuth) {
        history.push(AppRoute.Login);
      }
      throw error;
    }
  });
