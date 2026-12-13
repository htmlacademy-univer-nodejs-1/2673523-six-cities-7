import { configureStore } from '@reduxjs/toolkit';

import { createAPI } from '../api';
import { rootReducer } from './root-reducer';
import { fetchUserStatus } from './action';
import { sessionExpired } from './user-process/user-process';
import { Token } from '../utils';
import history from '../history';

const api = createAPI(() => store.dispatch(sessionExpired()));
const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({
    thunk: {
      extraArgument: {
        api,
        history
      },
    },
  }),
});

if (Token.get()) {
  store.dispatch(fetchUserStatus());
}

export default store;
