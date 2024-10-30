import { getInitials, getRandomColor } from './profile-avatar';

describe('getRandomColor', () => {
  it('should return a consistent color based on the first character of the title', () => {
    expect(getRandomColor('Alice')).toBe('#A5D8E2');
    expect(getRandomColor('Bob')).toBe('#BCA9EF');
  });

  it('should cycle through colors based on title character code', () => {
    const colors = ['#A5D8E2', '#BCA9EF', '#FFD3C0', '#EEB9D3', '#A5CFFF'];
    colors.forEach((color, index) => {
      const title = String.fromCharCode(index + 65);
      expect(getRandomColor(title)).toBe(color);
    });
  });
});

describe('getInitials', () => {
  it('should return the first and last initials of a single name', () => {
    expect(getInitials('Alice')).toBe('A');
  });

  it('should return the first and last initials of a two-part name', () => {
    expect(getInitials('Alice Smith')).toBe('AS');
  });

  it('should return the first and last initials of a multi-part name', () => {
    expect(getInitials('Alice B. Wonderland')).toBe('AW');
  });

  it('should handle empty or whitespace names gracefully', () => {
    expect(getInitials('')).toBe('');
    expect(getInitials(' ')).toBe('');
  });
});
