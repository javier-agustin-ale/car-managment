import {
  HttpErrorResponse,
  provideHttpClient,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Car } from '../../interfaces/car.interface';
import { NewCar } from '../../interfaces/new-car.interface';
import { environment } from '../../environments/environment';
import { CarService } from './car.service';

describe('CarService', () => {
  let service: CarService;
  let httpTestingController: HttpTestingController;

  const vehiclesUrl = `${environment.apiUrl}/vehicles`;

  const car: Car = {
    id: '42',
    name: 'Test car',
    manufacturer: 'Test manufacturer',
    model: 'Test model',
    fuel: 'Electric',
    type: 'Hatchback',
    vin: 'TEST-VIN',
    color: 'Blue',
    mileage: 12000,
  };

  const newCar: NewCar = {
    name: car.name,
    manufacturer: car.manufacturer,
    model: car.model,
    fuel: car.fuel,
    type: car.type,
    vin: car.vin,
    color: car.color,
    mileage: car.mileage,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(CarService);
  });

  afterEach(() => {
    service.dismissNotification();
    httpTestingController.verify();
  });

  it('loads the initial vehicle list and updates its loading state', () => {
    const cars: Car[] = [car];
    const receivedCars: Car[][] = [];
    const loadingStates: boolean[] = [];
    service.carList$.subscribe((list) => receivedCars.push(list));
    service.isCarListLoading$.subscribe((loading) =>
      loadingStates.push(loading),
    );

    const request = httpTestingController.expectOne(vehiclesUrl);
    expect(request.request.method).toBe('GET');
    request.flush(cars);

    expect(receivedCars).toEqual([[], cars]);
    expect(loadingStates).toEqual([true, false]);
  });

  it('gets a vehicle by id', () => {
    httpTestingController.expectOne(vehiclesUrl).flush([]);

    let receivedCar: Car | undefined;
    service.getCarById$(car.id).subscribe((result) => (receivedCar = result));

    const request = httpTestingController.expectOne(`${vehiclesUrl}/${car.id}`);
    expect(request.request.method).toBe('GET');
    request.flush(car);

    expect(receivedCar).toEqual(car);
  });

  it('saves a vehicle and refreshes the vehicle list', () => {
    httpTestingController.expectOne(vehiclesUrl).flush([]);

    let result: boolean | HttpErrorResponse | undefined;
    service.saveNewCar$(newCar).subscribe((response) => (result = response));

    const saveRequest = httpTestingController.expectOne(vehiclesUrl);
    expect(saveRequest.request.method).toBe('POST');
    expect(saveRequest.request.body).toEqual(newCar);
    saveRequest.flush(car);

    const refreshRequest = httpTestingController.expectOne(vehiclesUrl);
    expect(refreshRequest.request.method).toBe('GET');
    refreshRequest.flush([car]);

    expect(result).toBeTrue();
  });

  it('returns a save error and publishes its message', () => {
    httpTestingController.expectOne(vehiclesUrl).flush([]);
    spyOn(console, 'error');

    let result: boolean | HttpErrorResponse | undefined;
    const notifications: (string | null)[] = [];
    service.notification$.subscribe((message) => notifications.push(message));
    service.saveNewCar$(newCar).subscribe((response) => (result = response));

    const request = httpTestingController.expectOne(vehiclesUrl);
    request.flush('VIN already exists', {
      status: 409,
      statusText: 'Conflict',
    });

    expect(result).toEqual(jasmine.any(HttpErrorResponse));
    expect(result).toEqual(jasmine.objectContaining({ status: 409 }));
    expect(notifications).toEqual([null, 'VIN already exists']);
    expect(console.error).toHaveBeenCalled();
  });

  it('dismisses the current notification', () => {
    httpTestingController.expectOne(vehiclesUrl).flush([]);
    spyOn(console, 'error');

    let result: boolean | HttpErrorResponse | undefined;
    const notifications: (string | null)[] = [];
    service.notification$.subscribe((message) => notifications.push(message));
    service.saveNewCar$(newCar).subscribe((response) => (result = response));
    httpTestingController.expectOne(vehiclesUrl).flush('Save failed', {
      status: 500,
      statusText: 'Server Error',
    });

    service.dismissNotification();

    expect(result).toEqual(jasmine.any(HttpErrorResponse));
    expect(notifications).toEqual([null, 'Save failed', null]);
  });
});