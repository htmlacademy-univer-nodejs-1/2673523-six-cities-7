import { FormEvent, useCallback, useState } from 'react';
import Select from 'react-select';

import type { NewOffer, Type } from '../../types/types';
import LocationPicker from '../location-picker/location-picker';
import { CITIES, CityLocation, GOODS, OFFER_PHOTOS_COUNT, TYPES } from '../../const';
import { capitalize } from '../../utils';

type OfferFormProps = {
  offer: NewOffer;
  onSubmit: (offerData: NewOffer) => Promise<unknown>;
};

const OfferForm = ({ offer, onSubmit }: OfferFormProps): JSX.Element => {
  const [city, setCity] = useState(offer.city);
  const [location, setLocation] = useState(offer.location);
  const [amenitiesError, setAmenitiesError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLocationChange = useCallback(({ lat, lng }: { lat: number; lng: number }) => {
    setLocation({ latitude: lat, longitude: lng });
  }, []);

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const amenities = formData.getAll('amenities').map(String);
    if (!amenities.length) {
      setAmenitiesError(true);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: String(formData.get('title')).trim(),
        description: String(formData.get('description')).trim(),
        city,
        previewImage: String(formData.get('previewImage')).trim(),
        photos: formData.getAll('photos').map((photo) => String(photo).trim()),
        isPremium: formData.has('isPremium'),
        type: formData.get('type') as Type,
        roomsCount: Number(formData.get('roomsCount')),
        guestsCount: Number(formData.get('guestsCount')),
        price: Number(formData.get('price')),
        amenities,
        location,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="form offer-form" onSubmit={handleFormSubmit}>
      <fieldset className="title-fieldset">
        <div className="form__input-wrapper">
          <label htmlFor="title" className="title-fieldset__label">Title</label>
          <input
            className="form__input title-fieldset__text-input"
            name="title"
            id="title"
            required
            minLength={10}
            maxLength={100}
            defaultValue={offer.title}
          />
        </div>
        <div className="title-fieldset__checkbox-wrapper">
          <input className="form__input" type="checkbox" name="isPremium" id="isPremium" defaultChecked={offer.isPremium} />
          <label htmlFor="isPremium" className="title-fieldset__checkbox-label">Premium</label>
        </div>
      </fieldset>
      <div className="form__input-wrapper">
        <label htmlFor="description" className="offer-form__label">Description</label>
        <textarea
          className="form__input offer-form__textarea"
          name="description"
          id="description"
          required
          minLength={20}
          maxLength={1024}
          defaultValue={offer.description}
        />
      </div>
      <div className="form__input-wrapper">
        <label htmlFor="previewImage" className="offer-form__label">Preview image URL</label>
        <input
          className="form__input offer-form__text-input"
          name="previewImage"
          id="previewImage"
          inputMode="url"
          required
          defaultValue={offer.previewImage}
        />
      </div>
      <fieldset className="goods-list">
        <legend className="goods-list__title">Gallery photo URLs</legend>
        {Array.from({ length: OFFER_PHOTOS_COUNT }, (_, index) => (
          <div className="form__input-wrapper" key={index}>
            <label htmlFor={`photo-${index}`} className="offer-form__label">Photo {index + 1}</label>
            <input
              className="form__input offer-form__text-input"
              name="photos"
              id={`photo-${index}`}
              inputMode="url"
              required
              defaultValue={offer.photos[index]}
            />
          </div>
        ))}
      </fieldset>
      <fieldset className="type-fieldset">
        <div className="form__input-wrapper">
          <label htmlFor="type" className="type-fieldset__label">Type</label>
          <Select
            className="type-fieldset__select"
            classNamePrefix="react-select"
            name="type"
            inputId="type"
            defaultValue={{ value: offer.type, label: capitalize(offer.type) }}
            options={TYPES.map((type) => ({ value: type, label: capitalize(type) }))}
          />
        </div>
        <div className="form__input-wrapper">
          <label htmlFor="price" className="type-fieldset__label">Price</label>
          <input
            className="form__input type-fieldset__number-input"
            type="number"
            name="price"
            id="price"
            required
            min={100}
            max={100000}
            defaultValue={offer.price}
          />
        </div>
        <div className="form__input-wrapper">
          <label htmlFor="roomsCount" className="type-fieldset__label">Rooms</label>
          <input
            className="form__input type-fieldset__number-input"
            type="number"
            name="roomsCount"
            id="roomsCount"
            required
            min={1}
            max={8}
            defaultValue={offer.roomsCount}
          />
        </div>
        <div className="form__input-wrapper">
          <label htmlFor="guestsCount" className="type-fieldset__label">Max guests</label>
          <input
            className="form__input type-fieldset__number-input"
            type="number"
            name="guestsCount"
            id="guestsCount"
            required
            min={1}
            max={10}
            defaultValue={offer.guestsCount}
          />
        </div>
      </fieldset>
      <fieldset className="goods-list">
        <legend className="goods-list__title">Amenities</legend>
        {amenitiesError && <p role="alert">Select at least one amenity.</p>}
        <ul className="goods-list__list">
          {GOODS.map((amenity, index) => (
            <li key={amenity} className="goods-list__item">
              <input
                type="checkbox"
                id={`amenity-${index}`}
                name="amenities"
                value={amenity}
                defaultChecked={offer.amenities.includes(amenity)}
                onChange={() => setAmenitiesError(false)}
              />
              <label className="goods-list__label" htmlFor={`amenity-${index}`}>{amenity}</label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="form__input-wrapper location-picker">
        <label htmlFor="cityName" className="location-picker__label">Location</label>
        <Select
          className="location-picker__select"
          classNamePrefix="react-select"
          inputId="cityName"
          defaultValue={{ value: city, label: city }}
          options={CITIES.map((name) => ({ value: name, label: name }))}
          onChange={(option) => {
            if (option) {
              setCity(option.value);
              setLocation(CityLocation[option.value]);
            }
          }}
        />
      </div>
      <LocationPicker city={{ name: city, location: CityLocation[city] }} onChange={handleLocationChange} location={location} />
      <button className="form__submit button" type="submit" disabled={isSubmitting}>Save</button>
    </form>
  );
};

export default OfferForm;
