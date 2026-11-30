import { MileagePipe } from './mileage.pipe';

describe('MileagePipe', () => {
  const pipe = new MileagePipe();

  it('formats mileage with English grouping and a space before km', () => {
    expect(pipe.transform(1500)).toBe('1,500 km');
    expect(pipe.transform(0)).toBe('0 km');
  });

  it('uses a dash for null or undefined mileage', () => {
    expect(pipe.transform(null)).toBe('-');
    expect(pipe.transform(undefined)).toBe('-');
  });
});
