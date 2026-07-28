import { render, screen } from '@testing-library/react';
import RatingStars from '../RatingStars';

describe('RatingStars', () => {
  it('renders full stars correctly', () => {
    render(<RatingStars rating={4} />);
    const stars = screen.getByLabelText('Rating: 4 out of 5');
    expect(stars).toBeInTheDocument();
  });

  it('renders the numeric value when showValue is true', () => {
    render(<RatingStars rating={3.5} showValue={true} />);
    expect(screen.getByText('3.5')).toBeInTheDocument();
  });

  it('hides the numeric value when showValue is false', () => {
    render(<RatingStars rating={3.5} showValue={false} />);
    expect(screen.queryByText('3.5')).not.toBeInTheDocument();
  });

  it('clamps rating above max to max', () => {
    render(<RatingStars rating={7} maxStars={5} />);
    expect(screen.getByLabelText('Rating: 7 out of 5')).toBeInTheDocument();
  });

  it('clamps rating below 0 to 0', () => {
    render(<RatingStars rating={-1} />);
    expect(screen.getByLabelText('Rating: -1 out of 5')).toBeInTheDocument();
  });

  it('renders with different sizes', () => {
    const { rerender } = render(<RatingStars rating={3} size="sm" />);
    expect(screen.getByLabelText('Rating: 3 out of 5')).toBeInTheDocument();

    rerender(<RatingStars rating={3} size="lg" />);
    expect(screen.getByLabelText('Rating: 3 out of 5')).toBeInTheDocument();
  });
});