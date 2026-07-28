import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterPanel from '../FilterPanel';

describe('FilterPanel', () => {
  const defaultProps = {
    city: '',
    category: '',
    sort: '',
    onCityChange: jest.fn(),
    onCategoryChange: jest.fn(),
    onSortChange: jest.fn(),
  };

  it('renders city filter dropdown', () => {
    render(<FilterPanel {...defaultProps} />);
    expect(screen.getByLabelText('City')).toBeInTheDocument();
  });

  it('renders category filter dropdown', () => {
    render(<FilterPanel {...defaultProps} />);
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
  });

  it('renders sort dropdown', () => {
    render(<FilterPanel {...defaultProps} />);
    expect(screen.getByLabelText('Sort By')).toBeInTheDocument();
  });

  it('renders all city options', () => {
    render(<FilterPanel {...defaultProps} />);
    const citySelect = screen.getByLabelText('City') as HTMLSelectElement;
    expect(citySelect.options.length).toBe(9); // "All Cities" + 8 cities
  });

  it('renders all category options', () => {
    render(<FilterPanel {...defaultProps} />);
    const categorySelect = screen.getByLabelText('Category') as HTMLSelectElement;
    expect(categorySelect.options.length).toBe(6); // "All Categories" + 5 categories
  });

  it('calls onCityChange when city is selected', async () => {
    const user = userEvent.setup();
    const onCityChange = jest.fn();
    render(<FilterPanel {...defaultProps} onCityChange={onCityChange} />);
    await user.selectOptions(screen.getByLabelText('City'), 'Istanbul');
    expect(onCityChange).toHaveBeenCalledWith('Istanbul');
  });

  it('calls onCategoryChange when category is selected', async () => {
    const user = userEvent.setup();
    const onCategoryChange = jest.fn();
    render(<FilterPanel {...defaultProps} onCategoryChange={onCategoryChange} />);
    await user.selectOptions(screen.getByLabelText('Category'), 'Historical');
    expect(onCategoryChange).toHaveBeenCalledWith('Historical');
  });

  it('calls onSortChange when sort is selected', async () => {
    const user = userEvent.setup();
    const onSortChange = jest.fn();
    render(<FilterPanel {...defaultProps} onSortChange={onSortChange} />);
    await user.selectOptions(screen.getByLabelText('Sort By'), 'rating');
    expect(onSortChange).toHaveBeenCalledWith('rating');
  });

  it('sends sort=name for Name (A-Z) option', async () => {
    const user = userEvent.setup();
    const onSortChange = jest.fn();
    render(<FilterPanel {...defaultProps} onSortChange={onSortChange} />);
    await user.selectOptions(screen.getByLabelText('Sort By'), 'name');
    expect(onSortChange).toHaveBeenCalledWith('name');
  });
});