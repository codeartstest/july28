import { render, screen } from '@testing-library/react';
import EmptyState from '../EmptyState';

describe('EmptyState', () => {
  it('renders default title and message', () => {
    render(<EmptyState />);
    expect(screen.getByText('No destinations found')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your search or filter criteria.')).toBeInTheDocument();
  });

  it('renders custom title and message', () => {
    render(<EmptyState title="No results" message="Try again" />);
    expect(screen.getByText('No results')).toBeInTheDocument();
    expect(screen.getByText('Try again')).toBeInTheDocument();
  });

  it('renders default icon', () => {
    render(<EmptyState />);
    expect(screen.getByText('🏖️')).toBeInTheDocument();
  });

  it('renders custom icon', () => {
    render(<EmptyState icon="🔍" />);
    expect(screen.getByText('🔍')).toBeInTheDocument();
  });
});