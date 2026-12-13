import { Link, Navigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';

import ReviewList from '../../components/review-list/review-list';
import Map from '../../components/map/map';
import Card from '../../components/card/card';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  fetchOffer,
  fetchPremiumOffers,
  fetchComments,
  postComment,
  deleteOffer,
} from '../../store/action';
import Spinner from '../../components/spinner/spinner';
import { capitalize, getStarsWidth, pluralize } from '../../utils';
import { CommentAuth } from '../../types/types';
import { getAuthorizationStatus, getIsAuthorized } from '../../store/user-process/selectors';
import {
  getIsOfferLoading,
  getIsCommentsLoading,
  getOfferError,
  getPremiumOffers,
  getOffer,
  selectComments,
  getCommentStatus,
} from '../../store/site-data/selectors';
import { getUser } from '../../store/user-process/selectors';
import Bookmark from '../../components/bookmark/bookmark';
import { AppRoute, AuthorizationStatus, CityLocation, DEFAULT_AVATAR, HttpCode } from '../../const';
import history from '../../history';

const Property = (): JSX.Element | null => {
  const { id: offerId } = useParams();
  const dispatch = useAppDispatch();
  const authorizationStatus = useAppSelector(getAuthorizationStatus);
  const isAuthorized = useAppSelector(getIsAuthorized);
  const isOfferLoading = useAppSelector(getIsOfferLoading);
  const isCommentsLoading = useAppSelector(getIsCommentsLoading);
  const offerError = useAppSelector(getOfferError);
  const user = useAppSelector(getUser);
  const loadedOffer = useAppSelector(getOffer);
  const offer = loadedOffer?.id === offerId ? loadedOffer : null;
  const offerCity = offer?.city;
  const premiumOffers = useAppSelector(getPremiumOffers);
  const comments = useAppSelector(selectComments);
  const commentStatus = useAppSelector(getCommentStatus);

  useEffect(() => {
    if (offerId && authorizationStatus !== AuthorizationStatus.Unknown) {
      dispatch(fetchOffer(offerId));
    }
  }, [offerId, authorizationStatus, dispatch]);

  useEffect(() => {
    if (offerId) {
      dispatch(fetchComments(offerId));
    }
  }, [dispatch, offerId]);

  useEffect(() => {
    if (offerCity) {
      dispatch(fetchPremiumOffers(offerCity));
    }
  }, [dispatch, offerCity, isAuthorized]);

  if (!offer && (isOfferLoading || authorizationStatus === AuthorizationStatus.Unknown)) {
    return <Spinner />;
  }

  if (!offer) {
    if (offerError === HttpCode.NotFound || offerError === HttpCode.BadRequest) {
      return <Navigate to={AppRoute.NotFound} replace />;
    }

    return offerError === undefined ? null : (
      <main className="container">
        <p>Could not load the offer.</p>
        <button type="button" onClick={() => offerId && dispatch(fetchOffer(offerId))}>Retry</button>
      </main>
    );
  }

  const {
    id,
    photos,
    isPremium,
    isFavorite,
    title,
    rating,
    type,
    roomsCount,
    guestsCount,
    price,
    amenities,
    author,
    description,
    city,
    location,
  } = offer;
  const isAuthor = author.id === user?.id;
  const otherPremiumOffers = premiumOffers.filter((premium) => premium.city === city && premium.id !== id);
  const locations = otherPremiumOffers.map(
    ({ id: premiumId, location: premiumLocation }) => ({
      id: premiumId,
      ...premiumLocation,
    })
  );
  locations.push({ id, ...location });

  const handleDeleteClick = () => {
    dispatch(deleteOffer(id));
  };

  const handleFormSubmit = async (formData: Omit<CommentAuth, 'id'>) => {
    const result = await dispatch(postComment({ id, ...formData }));
    if (postComment.fulfilled.match(result) && history.location.pathname === `${AppRoute.Property}/${id}`) {
      dispatch(fetchOffer(id));
    }
  };

  return (
    <div className="page">
      <main className="page__main page__main--property">
        <section className="property">
          <div className="property__gallery-container container">
            <div className="property__gallery">
              {photos.map((photo, index) => (
                <div key={index} className="property__image-wrapper">
                  <img className="property__image" src={photo} alt={title} />
                </div>
              ))}
            </div>
          </div>
          <div className="property__container container">
            <div className="property__wrapper">
              {isPremium && (
                <div className="property__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="property__name-wrapper">
                <h1 className="property__name">{title}</h1>
                <Bookmark id={id} isActive={isFavorite} place="property" />
              </div>
              {isAuthor && (
                <div className="property__controls">
                  <Link
                    to={`${AppRoute.Property}/${id}${AppRoute.Edit}`}
                    className="property__edit-link"
                  >
                    Edit
                  </Link>
                  <button
                    className="property__delete-button"
                    type="button"
                    onClick={handleDeleteClick}
                  >
                    Delete
                  </button>
                </div>
              )}
              <div className="property__rating rating">
                <div className="property__stars rating__stars">
                  <span style={{ width: getStarsWidth(rating) }} />
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="property__rating-value rating__value">
                  {rating}
                </span>
              </div>
              <ul className="property__features">
                <li className="property__feature property__feature--entire">
                  {capitalize(type)}
                </li>
                <li className="property__feature property__feature--bedrooms">
                  {roomsCount} {pluralize('Room', roomsCount)}
                </li>
                <li className="property__feature property__feature--adults">
                  Max {guestsCount} {pluralize('guest', guestsCount)}
                </li>
              </ul>
              <div className="property__price">
                <b className="property__price-value">€{price}</b>
                <span className="property__price-text">&nbsp;night</span>
              </div>
              <div className="property__inside">
                <h2 className="property__inside-title">What&apos;s inside</h2>
                {amenities.length > 0 && (
                  <ul className="property__inside-list">
                    {amenities.map((good) => (
                      <li key={good} className="property__inside-item">
                        {good}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="property__host">
                <h2 className="property__host-title">Meet the host</h2>
                <div className="property__host-user user">
                  <div
                    className={`property__avatar-wrapper${
                      author.type === 'pro' ? ' property__avatar-wrapper--pro' : ''
                    } user__avatar-wrapper`}
                  >
                    <img
                      className="property__avatar user__avatar"
                      src={author.avatarUrl || DEFAULT_AVATAR}
                      width={74}
                      height={74}
                      alt=""
                    />
                  </div>
                  <span className="property__user-name">{author.name}</span>
                  {author.type === 'pro' && (
                    <span className="property__user-status">Pro</span>
                  )}
                </div>
                <div className="property__description">
                  <p className="property__text">{description}</p>
                </div>
              </div>
              {isCommentsLoading ? <Spinner /> : <ReviewList
                key={id}
                reviews={comments}
                isAuthorized={isAuthorized}
                onSubmit={handleFormSubmit}
                submitStatus={commentStatus}
              />}
            </div>
          </div>
          <Map
            city={{ name: city, location: CityLocation[city] }}
            locations={locations}
            activeOffer={id}
            place="property"
          />
        </section>
        {otherPremiumOffers.length > 0 && <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Premium offers
            </h2>
            <div className="near-places__list places__list">
              {otherPremiumOffers.map((premiumOffer) => (
                <Card
                  key={premiumOffer.id}
                  {...premiumOffer}
                  classPrefix="near-places"
                />
              ))}
            </div>
          </section>
        </div>}
      </main>
    </div>
  );
};

export default Property;
