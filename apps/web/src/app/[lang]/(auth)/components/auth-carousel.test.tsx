import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import AuthCarousel from './auth-carousel';
 

describe('Auth Carousel', () => {
  
  beforeEach(() => {
    render(<AuthCarousel />);
  });
  
  it('has container to hold the slides', async () => {
    const carousel = await screen.findByTestId('auth-carousel');
    expect(carousel).toBeVisible();
  });

  it('has clickable previous slide button', async () => {
    const prevButton = await screen.findByTestId('auth-carousel-prev-button');
    expect(prevButton).toBeVisible();
    fireEvent.click(prevButton);
  });

  it('has clickable next slide button', async () => {
    const nextButton = await screen.findByTestId('auth-carousel-next-button');
    expect(nextButton).toBeVisible();
    fireEvent.click(nextButton);
  });

});
