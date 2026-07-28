import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DestinationCard from '../DestinationCard';
import type { DestinationSummary } from '../../../types/destination';

const mockDestination: DestinationSummary = {
  id: '1',
  name: 'Hagia Sophia',
  city: 'Istanbul',
  category: 'Historical',
  short_description: 'Iconic Byzantine cathedral turned mosque',
  rating: 4.8,
  images: ['https://cdn.example.com/hagia-sophia-1.jpg'],
};

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('DestinationCard', () => {
  it('renders destination name', () => {
    renderWithRouter(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('Hagia Sophia')).toBeInTheDocument();
  });

  it('renders city with pin emoji', () => {
    renderWithRouter(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText(/Istanbul/)).toBeInTheDocument();
  });

  it('renders category badge', () => {
    renderWithRouter(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('Historical')).toBeInTheDocument();
  });

  it('renders short description', () => {
    renderWithRouter(<DestinationCard destination={mockDestination} />);
    expect(screen.getByText('Iconic Byzantine cathedral turned mosque')).toBeInTheDocument();
  });

  it('renders image with correct alt text', () => {
    renderWithRouter(<DestinationCard destination={mockDestination} />);
    const img = screen.getByAltText('Hagia Sophia');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'https://cdn.example.com/hagia-sophia-1.jpg');
  });

  it('links to destination detail page', () => {
    renderWithRouter(<DestinationCard destination={mockDestination} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/destinations/1');
  });
});
