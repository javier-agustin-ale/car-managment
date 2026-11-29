import { HttpErrorResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { NewCar } from '../../../interfaces/new-car.interface';
import { CarService } from '../../../services/car/car.service';
import { NewCarDialog } from './new-car-dialog';

describe('NewCarDialog', () => {
  let fixture: ComponentFixture<NewCarDialog>;
  let carService: jasmine.SpyObj<CarService>;
  let closeDialog: jasmine.Spy;

  const validCar: NewCar = {
    name: 'Test car',
    manufacturer: 'Test manufacturer',
    model: 'Test model',
    fuel: 'Electric',
    type: 'Hatchback',
    vin: 'TEST-VIN',
    color: '',
    mileage: null,
  };

  beforeEach(async () => {
    carService = jasmine.createSpyObj<CarService>('CarService', [
      'saveNewCar$',
    ]);
    carService.saveNewCar$.and.returnValue(of(true));
    closeDialog = spyOn(HTMLDialogElement.prototype, 'close').and.stub();
    spyOn(HTMLDialogElement.prototype, 'showModal').and.stub();

    await TestBed.configureTestingModule({
      imports: [NewCarDialog],
      providers: [
        provideZonelessChangeDetection(),
        { provide: CarService, useValue: carService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewCarDialog);
    fixture.detectChanges();
  });

  it('opens the dialog after view initialization', () => {
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
  });

  it('blocks submission while required fields are empty', () => {
    const event = jasmine.createSpyObj<Event>('Event', ['preventDefault']);

    fixture.componentInstance.saveNewCar(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(carService.saveNewCar$).not.toHaveBeenCalled();
    expect(fixture.componentInstance.message()).toBe(
      'Please complete all required fields.',
    );
  });

  it('submits a valid car and closes the dialog on success', () => {
    const component = fixture.componentInstance;
    const event = jasmine.createSpyObj<Event>('Event', ['preventDefault']);
    component.newCarModel.set(validCar);
    fixture.detectChanges();

    component.saveNewCar(event);

    expect(carService.saveNewCar$).toHaveBeenCalledOnceWith(validCar);
    expect(component.saveSucceeded).toBeTrue();
    expect(closeDialog).toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('displays the service error and leaves the dialog open', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: 'VIN already exists',
    });
    carService.saveNewCar$.and.returnValue(of(error));
    const component = fixture.componentInstance;
    component.newCarModel.set(validCar);
    fixture.detectChanges();

    component.saveNewCar(new Event('submit'));

    expect(component.message()).toBe('Error 400: VIN already exists');
    expect(component.saveSucceeded).toBeFalse();
    expect(closeDialog).not.toHaveBeenCalled();
  });
});
