import { Navigate, useLocation } from 'react-router-dom';
import type { To } from 'react-router-dom';
import { AppRoute, AuthorizationStatus } from '../../const';
import { useAppSelector } from '../../hooks';
import { getAuthorizationStatus } from '../../store/user-process/selectors';
import Spinner from '../spinner/spinner';

type PrivateRouteProps = {
  restrictedFor: AuthorizationStatus;
  redirectTo: AppRoute;
  children: JSX.Element;
}

const PrivateRoute = ({ children, restrictedFor, redirectTo }: PrivateRouteProps): JSX.Element => {
  const authorizationStatus = useAppSelector(getAuthorizationStatus);
  const { pathname, search, hash, state } = useLocation();


  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (authorizationStatus !== restrictedFor) {
    return children;
  }

  if (restrictedFor === AuthorizationStatus.NoAuth) {
    return <Navigate to={redirectTo} state={{ from: { pathname, search, hash } }} replace />;
  }

  const { from } = (state as { from?: To } | null) ?? {};
  return <Navigate to={from ?? redirectTo} replace />;
};

export default PrivateRoute;
