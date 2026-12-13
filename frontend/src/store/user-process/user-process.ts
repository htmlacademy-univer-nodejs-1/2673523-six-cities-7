import { createSlice, isAnyOf } from '@reduxjs/toolkit';

import type { UserProcess } from '../../types/state';
import { fetchUserStatus, loginUser, logoutUser } from '../action';
import { AuthorizationStatus, StoreSlice } from '../../const';
import { Token } from '../../utils';

const initialState: UserProcess = {
  authorizationStatus: Token.get() ? AuthorizationStatus.Unknown : AuthorizationStatus.NoAuth,
  user: null,
};

export const userProcess = createSlice({
  name: StoreSlice.UserProcess,
  initialState,
  reducers: {
    sessionExpired(state) {
      state.user = null;
      state.authorizationStatus = AuthorizationStatus.NoAuth;
    },
  },
  extraReducers(builder) {
    builder
      .addMatcher(isAnyOf(fetchUserStatus.fulfilled, loginUser.fulfilled), (state, action) => {
        state.user = action.payload;
        state.authorizationStatus = AuthorizationStatus.Auth;
      })
      .addMatcher(isAnyOf(fetchUserStatus.rejected, logoutUser.fulfilled), (state) => {
        state.user = null;
        state.authorizationStatus = AuthorizationStatus.NoAuth;
      });
  }
});

export const { sessionExpired } = userProcess.actions;
