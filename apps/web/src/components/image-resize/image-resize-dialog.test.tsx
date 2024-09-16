import React from 'react';
import { fireEvent, render, screen, waitFor } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { ImageResizeDialog } from './image-resize-dialog';
import { compressImage, ImageFile } from '@/utils/compress-image';
import getResizedImageCanvas from '@/utils/resize-image';
import english from '@/locales/en.json';

// Mock dependencies
jest.mock('@/utils/compress-image');
jest.mock('@/utils/resize-image');

describe('ImageResizeDialog', () => {
  const mockImage: ImageFile = {
    id: 'mock-image-id',
    file: new File([''], 'test.jpg', { type: 'image/jpeg' }),
    url: 'test-url',
    width: 100,
    height: 100,
    size: 100
  };
  const mockOnClose = jest.fn();
  const mockOnConfirm = jest.fn();

  function renderUI() {
    render(
      <ImageResizeDialog
        cropShape={'round'}
        open={true}
        onClose={mockOnClose}
        image={mockImage}
        onConfirm={mockOnConfirm}
        aspectRatio={1}
      />,
      { catalog: english }
    );
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the dialog when open is true', () => {
    renderUI();
    expect(screen.getByText('Zoom')).toBeInTheDocument();
    expect(screen.getByText('Rotate')).toBeInTheDocument();
  });

  it('calls onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <ImageResizeDialog
        cropShape={'round'}
        open={true}
        onClose={mockOnClose}
        image={mockImage}
        onConfirm={mockOnConfirm}
        aspectRatio={1}
      />
    );

    await user.click(screen.getByText('Cancel'));
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('does not process image when confirm button is clicked without editing', async () => {
    const user = userEvent.setup();

    renderUI();

    await user.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(getResizedImageCanvas).not.toHaveBeenCalled();
      expect(compressImage).not.toHaveBeenCalled();
      expect(mockOnConfirm).toHaveBeenCalledWith(mockImage);
    });
  });

  it('processes and confirms image when confirm button is clicked after editing', async () => {
    const user = userEvent.setup();
    const mockCroppedCanvas = {
      toBlob: jest.fn((callback) =>
        callback(new Blob(['mock-blob'], { type: 'image/jpeg' }))
      )
    };
    (getResizedImageCanvas as jest.Mock).mockResolvedValue(mockCroppedCanvas);
    (compressImage as jest.Mock).mockResolvedValue(mockImage);

    renderUI();

    // Locate the Zoom slider
    const zoomSlider = screen.getByLabelText('Zoom');
    fireEvent.change(zoomSlider, { target: { value: '2' } });

    // Wait for the crop to complete
    await waitFor(() => {
      expect(zoomSlider).toHaveValue('2');
    });

    await user.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(getResizedImageCanvas).toHaveBeenCalled();
      expect(compressImage).toHaveBeenCalled();
      expect(mockOnConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          file: expect.any(File),
          url: expect.any(String)
        })
      );
    });
  });

  it('shows error message when image processing fails', async () => {
    const user = userEvent.setup();
    (getResizedImageCanvas as jest.Mock).mockRejectedValue(
      new Error('Test error')
    );

    renderUI();

    const zoomSlider = screen.getByLabelText('Zoom');
    fireEvent.change(zoomSlider, { target: { value: '2' } });
    await user.click(screen.getByText('Confirm'));

    expect(await screen.findByText(/Something went wrong/)).toBeVisible();
  });

  it('updates zoom and calls resize function with correct data', async () => {
    const user = userEvent.setup();
    renderUI();

    const zoomInput = screen.getByRole('slider', { name: 'Zoom' });
    fireEvent.change(zoomInput, { target: { value: '2' } });

    const preview = document
      .getElementsByClassName('reactEasyCrop_Image reactEasyCrop_Contain')
      .item(0) as HTMLImageElement;
    expect(getComputedStyle(preview).transform).toMatch('scale(2)');

    await user.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(getResizedImageCanvas).toHaveBeenCalledWith(
        'test-url',
        expect.objectContaining({}),
        0 // rotation should be 0
      );
    });
  });

  it('updates rotation and calls resize function with correct data', async () => {
    const user = userEvent.setup();
    renderUI();

    const zoomInput = screen.getByRole('slider', { name: 'Rotate' });
    fireEvent.change(zoomInput, { target: { value: '2' } });

    await user.click(screen.getByText('Confirm'));

    await waitFor(() => {
      expect(getResizedImageCanvas).toHaveBeenCalledWith(
        'test-url',
        expect.objectContaining({}),
        2 // rotation should be 2
      );
    });
  });
});
